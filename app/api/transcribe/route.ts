import OpenAI from "openai";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  PLANS,
  effectivePlanCode,
  usageWindowStart,
} from "@/lib/plans";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return Response.json({ error: "Faça login para transcrever." }, { status: 401 });
    }

    if (!process.env.OPENAI_API_KEY) {
      return Response.json(
        { error: "OPENAI_API_KEY não configurada. Crie o arquivo .env.local." },
        { status: 500 }
      );
    }

    // --- Verificação de limite do plano ---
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
    const limitSeconds = plan.minutesPerMonth * 60;

    if (usedSeconds >= limitSeconds) {
      return Response.json(
        {
          error: `Você atingiu o limite de ${plan.minutesPerMonth} min do plano ${plan.name}. Faça upgrade em /planos.`,
          code: "LIMIT_REACHED",
        },
        { status: 402 }
      );
    }

    // --- Transcrição ---
    const formData = await req.formData();
    const file = formData.get("audio");

    if (!file || typeof file === "string") {
      return Response.json(
        { error: "Nenhum arquivo de áudio enviado." },
        { status: 400 }
      );
    }

    if (file.size > 25 * 1024 * 1024) {
      return Response.json(
        { error: "Arquivo muito grande (máx. 25 MB)." },
        { status: 400 }
      );
    }

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const transcription = await openai.audio.transcriptions.create({
      file,
      model: "whisper-1",
      response_format: "verbose_json",
    });

    const durationSeconds = transcription.duration ?? 0;

    // Timestamps por trecho (para exportar SRT)
    const segments =
      (
        transcription as unknown as {
          segments?: { start: number; end: number; text: string }[];
        }
      ).segments?.map((s) => ({
        start: s.start,
        end: s.end,
        text: s.text.trim(),
      })) ?? null;

    // --- Registro de uso (service role, ignora RLS) ---
    const admin = createAdminClient();
    const { data: saved } = await admin
      .from("transcriptions")
      .insert({
        user_id: user.id,
        file_name: file.name,
        duration_seconds: durationSeconds,
        detected_language: transcription.language ?? null,
        transcript: transcription.text,
        segments,
      })
      .select("id")
      .single();

    const remainingMinutes = Math.max(
      0,
      Math.round(((limitSeconds - usedSeconds - durationSeconds) / 60) * 10) / 10
    );

    return Response.json({
      id: saved?.id ?? null,
      text: transcription.text,
      language: transcription.language,
      duration: durationSeconds,
      segments,
      remainingMinutes,
      plan: planCode,
    });
  } catch (err) {
    console.error("Erro na transcrição:", err);
    const message =
      err instanceof Error ? err.message : "Erro ao transcrever o áudio.";
    return Response.json({ error: message }, { status: 500 });
  }
}
