/**
 * Feature flags do app.
 * NEXT_PUBLIC_BILLING_ENABLED=true  → cobrança real via Abacate Pay
 * NEXT_PUBLIC_BILLING_ENABLED=false → upgrade direto, sem pagamento (modo teste)
 */
export const BILLING_ENABLED =
  process.env.NEXT_PUBLIC_BILLING_ENABLED === "true";
