import type Stripe from "stripe";

import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe, subscriptionPeriodEnd } from "@/lib/stripe";

export async function POST(req: Request) {
  const stripe = getStripe();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    return Response.json(
      { error: "STRIPE_WEBHOOK_SECRET não configurada." },
      { status: 500 }
    );
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return Response.json({ error: "Assinatura ausente." }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      await req.text(),
      signature,
      webhookSecret
    );
  } catch {
    return Response.json({ error: "Assinatura inválida." }, { status: 400 });
  }

  const admin = createAdminClient();

  // Idempotência: registra o evento; duplicado = já processado
  const { error: insertError } = await admin
    .from("webhook_events")
    .insert({ id: event.id, event: event.type, payload: event as unknown });

  if (insertError) {
    return Response.json({ received: true, duplicated: true });
  }

  async function activate(
    userId: string,
    plan: string,
    subscriptionId: string | null,
    periodEnd: Date
  ) {
    if (plan !== "pro" && plan !== "business") return;
    const now = new Date();
    await admin
      .from("subscriptions")
      .update({
        plan_code: plan,
        status: "active",
        stripe_subscription_id: subscriptionId,
        current_period_start: now.toISOString(),
        current_period_end: periodEnd.toISOString(),
        updated_at: now.toISOString(),
      })
      .eq("user_id", userId);
  }

  try {
    switch (event.type) {
      // Primeiro pagamento concluído
      case "checkout.session.completed": {
        const session = event.data.object;
        const userId = session.metadata?.userId;
        const plan = session.metadata?.plan;
        const subscriptionId =
          typeof session.subscription === "string"
            ? session.subscription
            : (session.subscription?.id ?? null);

        if (userId && plan && subscriptionId) {
          const sub = await stripe.subscriptions.retrieve(subscriptionId);
          await activate(userId, plan, subscriptionId, subscriptionPeriodEnd(sub));
        }
        break;
      }

      // Renovações mensais
      case "invoice.paid": {
        const invoice = event.data.object;
        const subscriptionId =
          typeof invoice.subscription === "string"
            ? invoice.subscription
            : ((invoice.subscription as Stripe.Subscription | null)?.id ?? null);

        if (subscriptionId) {
          const sub = await stripe.subscriptions.retrieve(subscriptionId);
          const userId = sub.metadata?.userId;
          const plan = sub.metadata?.plan;
          if (userId && plan) {
            await activate(userId, plan, subscriptionId, subscriptionPeriodEnd(sub));
          }
        }
        break;
      }

      // Cancelamento — acesso pago segue até current_period_end
      case "customer.subscription.deleted": {
        const sub = event.data.object;
        const userId = sub.metadata?.userId;
        if (userId) {
          await admin
            .from("subscriptions")
            .update({
              status: "cancelled",
              updated_at: new Date().toISOString(),
            })
            .eq("user_id", userId);
        }
        break;
      }
    }
  } catch (err) {
    console.error("Erro processando webhook Stripe:", err);
    return Response.json({ error: "Erro interno." }, { status: 500 });
  }

  return Response.json({ received: true });
}
