"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Loader2 } from "lucide-react";

import { BILLING_ENABLED } from "@/lib/flags";
import { PLANS, formatPrice, type PlanCode } from "@/lib/plans";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function PlanosPage() {
  const [loadingPlan, setLoadingPlan] = useState<PlanCode | null>(null);
  const [error, setError] = useState("");

  async function subscribe(plan: PlanCode) {
    if (plan === "free") return;
    setLoadingPlan(plan);
    setError("");

    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();

      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }
      if (!res.ok) throw new Error(data.error);

      // Billing desligado: plano ativado direto, sem checkout
      if (data.activated) {
        window.location.href = "/app?upgrade=success";
        return;
      }

      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao iniciar checkout.");
      setLoadingPlan(null);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-12">
      <header className="mb-10 text-center">
        <Button variant="ghost" size="sm" asChild className="mb-4">
          <Link href="/app">
            <ArrowLeft /> Voltar
          </Link>
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">Planos e preços</h1>
        <p className="text-muted-foreground mx-auto mt-2 max-w-md">
          Comece grátis. Faça upgrade quando precisar de mais minutos — cancele
          quando quiser.
        </p>
      </header>

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 md:grid-cols-3">
        {(Object.values(PLANS) as (typeof PLANS)[PlanCode][]).map((plan) => {
          const highlighted = plan.code === "pro";
          return (
            <Card
              key={plan.code}
              className={
                highlighted
                  ? "border-primary shadow-primary/15 relative shadow-xl md:scale-[1.03]"
                  : "relative"
              }
            >
              {highlighted && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                  Mais popular
                </Badge>
              )}
              <CardHeader>
                <CardTitle>{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
                <div className="mt-2">
                  <span className="text-3xl font-bold">
                    {plan.priceCents === 0
                      ? "R$ 0"
                      : formatPrice(plan.priceCents)}
                  </span>
                  <span className="text-muted-foreground text-sm">/mês</span>
                </div>
              </CardHeader>
              <CardContent className="flex-1">
                <ul className="flex flex-col gap-2.5">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm">
                      <Check className="text-primary mt-0.5 size-4 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                {plan.code === "free" ? (
                  <Button variant="outline" className="w-full" asChild>
                    <Link href="/login">Começar grátis</Link>
                  </Button>
                ) : (
                  <Button
                    className="w-full"
                    variant={highlighted ? "default" : "outline"}
                    disabled={loadingPlan !== null}
                    onClick={() => subscribe(plan.code)}
                  >
                    {loadingPlan === plan.code && (
                      <Loader2 className="animate-spin" />
                    )}
                    Assinar {plan.name}
                  </Button>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <p className="text-muted-foreground mt-8 text-center text-sm">
        {BILLING_ENABLED
          ? "Pagamento seguro via Stripe. Cancele quando quiser — o acesso permanece até o fim do período pago."
          : "🧪 Modo teste: pagamento desativado — assinar ativa o plano na hora, sem cobrança."}
      </p>
    </main>
  );
}
