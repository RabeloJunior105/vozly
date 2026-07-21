import OpenAI from "openai";

export const maxDuration = 60;

export async function POST(req) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return Response.json(
        { error: "OPENAI_API_KEY não configurada. Crie o arquivo .env.local." },
        { status: 500 }
      );
    }

    const { text, targetLanguage } = await req.json();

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

    return Response.json({
      translation: completion.choices[0].message.content.trim(),
    });
  } catch (err) {
    console.error("Erro na tradução:", err);
    return Response.json(
      { error: err?.message || "Erro ao traduzir o texto." },
      { status: 500 }
    );
  }
}
