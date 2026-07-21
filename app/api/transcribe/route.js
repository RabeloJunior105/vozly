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

    const formData = await req.formData();
    const file = formData.get("audio");

    if (!file || typeof file === "string") {
      return Response.json({ error: "Nenhum arquivo de áudio enviado." }, { status: 400 });
    }

    // Limite da API Whisper: 25 MB
    if (file.size > 25 * 1024 * 1024) {
      return Response.json({ error: "Arquivo muito grande (máx. 25 MB)." }, { status: 400 });
    }

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const transcription = await openai.audio.transcriptions.create({
      file,
      model: "whisper-1",
      response_format: "verbose_json",
    });

    return Response.json({
      text: transcription.text,
      language: transcription.language,
      duration: transcription.duration,
    });
  } catch (err) {
    console.error("Erro na transcrição:", err);
    return Response.json(
      { error: err?.message || "Erro ao transcrever o áudio." },
      { status: 500 }
    );
  }
}
