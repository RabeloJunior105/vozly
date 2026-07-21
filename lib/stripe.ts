import Stripe from "stripe";

let _stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error("STRIPE_SECRET_KEY não configurada.");
  }
  if (!_stripe) {
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  }
  return _stripe;
}

/** Fim do período atual da assinatura (compatível com versões novas e antigas da API). */
export function subscriptionPeriodEnd(sub: Stripe.Subscription): Date {
  const legacy = (sub as unknown as { current_period_end?: number })
    .current_period_end;
  const fromItem = (
    sub.items?.data?.[0] as unknown as { current_period_end?: number }
  )?.current_period_end;
  const unix = legacy ?? fromItem;
  return unix ? new Date(unix * 1000) : new Date(Date.now() + 32 * 86400_000);
}
