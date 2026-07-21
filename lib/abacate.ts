const BASE_URL = "https://api.abacatepay.com/v2";

type AbacateResponse<T> = {
  data: T;
  error: string | null;
  success: boolean;
};

export async function abacateFetch<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const apiKey = process.env.ABACATE_API_KEY;
  if (!apiKey) throw new Error("ABACATE_API_KEY não configurada.");

  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  const json = (await res.json()) as AbacateResponse<T>;
  if (!res.ok || !json.success) {
    throw new Error(json.error ?? `Abacate Pay: HTTP ${res.status}`);
  }
  return json.data;
}

export type AbacateBilling = {
  id: string;
  url: string;
  amount: number;
  status: "PENDING" | "EXPIRED" | "CANCELLED" | "PAID" | "REFUNDED";
  externalId: string | null;
};

export function createSubscriptionCheckout(params: {
  productId: string;
  externalId: string;
  completionUrl: string;
  returnUrl: string;
  metadata?: Record<string, unknown>;
}) {
  return abacateFetch<AbacateBilling>("/subscriptions/create", {
    method: "POST",
    body: JSON.stringify({
      items: [{ id: params.productId, quantity: 1 }],
      externalId: params.externalId,
      completionUrl: params.completionUrl,
      returnUrl: params.returnUrl,
      metadata: params.metadata,
      methods: ["CARD"],
    }),
  });
}
