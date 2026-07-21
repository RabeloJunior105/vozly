import { createClient } from "@/lib/supabase/server";
import {
  PLANS,
  effectivePlanCode,
  usageWindowStart,
} from "@/lib/plans";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return Response.json({ error: "Não autenticado." }, { status: 401 });
  }

  const { data: sub } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  if (!sub) {
    return Response.json({ error: "Assinatura não encontrada." }, { status: 500 });
  }

  const planCode = effectivePlanCode(sub);
  const plan = PLANS[planCode];
  const since = usageWindowStart(sub);

  const { data: rows } = await supabase
    .from("transcriptions")
    .select("duration_seconds")
    .eq("user_id", user.id)
    .gte("created_at", since.toISOString());

  const usedSeconds =
    rows?.reduce((acc, r) => acc + Number(r.duration_seconds ?? 0), 0) ?? 0;

  return Response.json({
    plan: planCode,
    planName: plan.name,
    usedMinutes: Math.round((usedSeconds / 60) * 10) / 10,
    limitMinutes: plan.minutesPerMonth,
    periodStart: since.toISOString(),
    periodEnd: sub.current_period_end,
    subscriptionStatus: sub.status,
  });
}
