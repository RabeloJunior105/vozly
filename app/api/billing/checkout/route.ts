import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe } from "@/lib/stripe";
import { BILLING_ENABLED } from "@/lib/flags";
import { PLANS } from "@/lib/plans";

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return Response.json({ error: "Faça login primeiro." }, { status: 401 });
    }

    const { plan } = (await req.json()) as { plan?: string };

    if (plan !== "pro" && plan !== "business") {
      return Response.json({ error: "Plano inválido." }, { status: 400 });
    }

    const admin = createAdminClient();

    // ===== Feature flag: billing desligado → ativa o plano direto =====
    if (!BILLING_ENABLED) {
      const now = new Date();
      const periodEnd = new Date(now);
      periodEnd.setDate(periodEnd.getDate() + 30);

      const { error } = await admin
        .from("subscriptions")
        .update({
          plan_code: plan,
          status: "active",
          current_period_start: now.toISOString(),
          current_period_end: periodEnd.toISOString(),
          updated_at: now.toISOString(),
        })
        .eq("user_id", user.id);

      if (error) {
        return Response.json({ error: error.message }, { status: 500 });
      }

      return Response.json({ activated: true, plan });
    }

    // ===== Billing ligado → Stripe Checkout (assinatura) =====
    const stripe = getStripe();
    const planInfo = PLANS[plan];
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

    // Reutiliza o customer da Stripe, se já existir
    const { data: sub } = await admin
      .from("subscriptions")
      .select("stripe_customer_id")
      .eq("user_id", user.id)
      .limit(1)
      .single();

    let customerId = sub?.stripe_customer_id as string | null;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email ?? undefined,
        metadata: { userId: user.id },
      });
      customerId = customer.id;
      await admin
        .from("subscriptions")
        .update({ stripe_customer_id: customerId })
        .eq("user_id", user.id);
    }

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      line_items: [
        {
          price_data: {
            currency: "brl",
            unit_amount: planInfo.priceCents,
            recurring: { interval: "month" },
            product_data: {
              name: `Vozly — Plano ${planInfo.name}`,
              description: `${planInfo.minutesPerMonth} minutos de transcrição por mês`,
            },
          },
          quantity: 1,
        },
      ],
      metadata: { userId: user.id, plan },
      subscription_data: { metadata: { userId: user.id, plan } },
      success_url: `${appUrl}/app?upgrade=success`,
      cancel_url: `${appUrl}/planos`,
      locale: "pt-BR",
    });

    return Response.json({ url: session.url });
  } catch (err) {
    console.error("Erro no checkout:", err);
    const message =
      err instanceof Error ? err.message : "Erro ao criar checkout.";
    return Response.json({ error: message }, { status: 500 });
  }
}
