export type PlanCode = "free" | "pro" | "business";

export type Plan = {
  code: PlanCode;
  name: string;
  priceCents: number;
  minutesPerMonth: number;
  description: string;
  features: string[];
};

export const PLANS: Record<PlanCode, Plan> = {
  free: {
    code: "free",
    name: "Free",
    priceCents: 0,
    minutesPerMonth: 10,
    description: "Para testar sem compromisso.",
    features: ["10 min de transcrição/mês", "Tradução para 12 idiomas"],
  },
  pro: {
    code: "pro",
    name: "Pro",
    priceCents: 1990,
    minutesPerMonth: 300,
    description: "Para uso frequente.",
    features: [
      "300 min de transcrição/mês",
      "Tradução para 12 idiomas",
      "Histórico completo",
      "Suporte por e-mail",
    ],
  },
  business: {
    code: "business",
    name: "Business",
    priceCents: 4990,
    minutesPerMonth: 1500,
    description: "Para times e alto volume.",
    features: [
      "1.500 min de transcrição/mês",
      "Tradução para 12 idiomas",
      "Histórico completo",
      "Suporte prioritário",
    ],
  },
};

export function formatPrice(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

/**
 * Janela de uso vigente: para plano pago com período ativo usa o período da
 * assinatura; caso contrário, o mês-calendário corrente (plano free).
 */
export function usageWindowStart(sub: {
  plan_code: string;
  status: string;
  current_period_start: string | null;
  current_period_end: string | null;
}): Date {
  const now = new Date();
  if (
    sub.plan_code !== "free" &&
    sub.status === "active" &&
    sub.current_period_start &&
    sub.current_period_end &&
    new Date(sub.current_period_end) > now
  ) {
    return new Date(sub.current_period_start);
  }
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

/** Plano efetivo: pago só vale se o período não expirou. */
export function effectivePlanCode(sub: {
  plan_code: string;
  status: string;
  current_period_end: string | null;
}): PlanCode {
  const now = new Date();
  if (
    sub.plan_code !== "free" &&
    sub.status === "active" &&
    sub.current_period_end &&
    new Date(sub.current_period_end) > now
  ) {
    return sub.plan_code as PlanCode;
  }
  return "free";
}
