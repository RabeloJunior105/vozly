import OpenAI from "openai";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return Response.json({ error: "Faça login para resumir." }, { status: 401 });
    }

    const { text, transcriptionId } = (await req.json()) as {
      text?: string;
      transcriptionId?: string;
    };

    if (!text) {
      return Response.json({ error: "Texto é obrigatório." }, { status: 400 });
    }

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "Você resume transcrições de áudio em português do Brasil. Estruture assim:\n\n**Resumo**\nUm parágrafo curto.\n\n**Tópicos principais**\n- item por linha\n\n**Ações/pendências** (só se houver)\n- item por linha\n\nSeja fiel ao conteúdo, sem inventar nada.",
        },
        { role: "user", content: text },
      ],
      temperature: 0.3,
    });

    const summary = completion.choices[0].message.content?.trim() ?? "";

    if (transcriptionId) {
      const admin = createAdminClient();
      await admin
        .from("transcriptions")
        .update({ summary })
        .eq("id", transcriptionId)
        .eq("user_id", user.id);
    }

    return Response.json({ summary });
  } catch (err) {
    console.error("Erro no resumo:", err);
    const message = err instanceof Error ? err.message : "Erro ao resumir.";
    return Response.json({ error: message }, { status: 500 });
  }
}
