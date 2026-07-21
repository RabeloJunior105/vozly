/**
 * Cria os produtos de assinatura (Pro e Business) na Abacate Pay.
 * Uso: npm run setup:abacate  (lê ABACATE_API_KEY do .env.local)
 * Copie os IDs impressos para ABACATE_PRODUCT_ID_PRO e ABACATE_PRODUCT_ID_BUSINESS.
 */
const API_KEY = process.env.ABACATE_API_KEY;

if (!API_KEY) {
  console.error("❌ Defina ABACATE_API_KEY no .env.local antes de rodar.");
  process.exit(1);
}

const PRODUCTS = [
  {
    externalId: "plano-pro-mensal",
    name: "Vozly — Plano Pro",
    description: "300 minutos de transcrição por mês + tradução ilimitada.",
    price: 1990,
    currency: "BRL",
    cycle: "MONTHLY",
  },
  {
    externalId: "plano-business-mensal",
    name: "Vozly — Plano Business",
    description: "1.500 minutos de transcrição por mês + suporte prioritário.",
    price: 4990,
    currency: "BRL",
    cycle: "MONTHLY",
  },
];

for (const product of PRODUCTS) {
  const res = await fetch("https://api.abacatepay.com/v2/products/create", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(product),
  });

  const json = await res.json();

  if (!res.ok || !json.success) {
    console.error(`❌ Erro ao criar "${product.name}":`, json.error ?? res.status);
    continue;
  }

  const envVar = product.externalId.includes("pro")
    ? "ABACATE_PRODUCT_ID_PRO"
    : "ABACATE_PRODUCT_ID_BUSINESS";

  console.log(`✅ ${product.name}`);
  console.log(`   ${envVar}=${json.data.id}\n`);
}

console.log("Cole as variáveis acima no seu .env.local.");
