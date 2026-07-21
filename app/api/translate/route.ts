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
      return Response.json({ error: "Faça login para traduzir." }, { status: 401 });
    }

    if (!process.env.OPENAI_API_KEY) {
      return Response.json(
        { error: "OPENAI_API_KEY não configurada. Crie o arquivo .env.local." },
        { status: 500 }
      );
    }

    const { text, targetLanguage, transcriptionId } = (await req.json()) as {
      text?: string;
      targetLanguage?: string;
      transcriptionId?: string;
    };

    if (!text || !targetLanguage) {
      return Response.json(
        { error: "Texto e idioma de destino são obrigatórios." },
        { status: 400 }
      );
    }

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `Você é um tradutor profissional. Traduza o texto do usuário para ${targetLanguage}. Retorne APENAS a tradução, sem explicações, comentários ou aspas.`,
        },
        { role: "user", content: text },
      ],
      temperature: 0.2,
    });

    const translation = completion.choices[0].message.content?.trim() ?? "";

    // Salva a tradução no histórico, se vinculada a uma transcrição
    if (transcriptionId) {
      const admin = createAdminClient();
      await admin
        .from("transcriptions")
        .update({ translation, target_language: targetLanguage })
        .eq("id", transcriptionId)
        .eq("user_id", user.id);
    }

    return Response.json({ translation });
  } catch (err) {
    console.error("Erro na tradução:", err);
    const message =
      err instanceof Error ? err.message : "Erro ao traduzir o texto.";
    return Response.json({ error: message }, { status: 500 });
  }
}
