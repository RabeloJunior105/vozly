// Depreciado: o billing migrou para a Stripe (/api/webhooks/stripe).
export async function POST() {
  return Response.json(
    { error: "Endpoint desativado. Billing migrado para a Stripe." },
    { status: 410 }
  );
}
