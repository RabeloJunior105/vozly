"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Copy,
  CreditCard,
  Download,
  FileText,
  FolderOpen,
  History,
  Languages,
  ListChecks,
  Loader2,
  LogOut,
  Mic,
  Sparkles,
  Square,
} from "lucide-react";

import {
  createSpeechRecognition,
  LIVE_LANGUAGES,
  type SpeechRecognitionLike,
} from "@/lib/speech";
import { baseName, downloadFile, toSRT, type Segment } from "@/lib/export";
import { defaultLiveLang, defaultTargetLang } from "@/lib/locale";
import { createClient } from "@/lib/supabase/client";
import { LogoIcon } from "@/components/logo";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const LANGUAGES = [
  { code: "Português (Brasil)", label: "🇧🇷 Português" },
  { code: "Inglês", label: "🇺🇸 Inglês" },
  { code: "Espanhol", label: "🇪🇸 Espanhol" },
  { code: "Francês", label: "🇫🇷 Francês" },
  { code: "Alemão", label: "🇩🇪 Alemão" },
  { code: "Italiano", label: "🇮🇹 Italiano" },
  { code: "Japonês", label: "🇯🇵 Japonês" },
  { code: "Chinês (Mandarim)", label: "🇨🇳 Chinês" },
  { code: "Coreano", label: "🇰🇷 Coreano" },
  { code: "Russo", label: "🇷🇺 Russo" },
  { code: "Árabe", label: "🇸🇦 Árabe" },
  { code: "Hindi", label: "🇮🇳 Hindi" },
] as const;

type Usage = {
  plan: string;
  planName: string;
  usedMinutes: number;
  limitMinutes: number;
};

export default function AppPage() {
  const router = useRouter();
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [transcription, setTranscription] = useState("");
  const [transcriptionId, setTranscriptionId] = useState<string | null>(null);
  const [segments, setSegments] = useState<Segment[] | null>(null);
  const [detectedLanguage, setDetectedLanguage] = useState("");
  const [translation, setTranslation] = useState("");
  const [summary, setSummary] = useState("");
  const [targetLanguage, setTargetLanguage] = useState<string>("Inglês");
  const [loadingTranscribe, setLoadingTranscribe] = useState(false);
  const [loadingTranslate, setLoadingTranslate] = useState(false);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [error, setError] = useState("");
  const [usage, setUsage] = useState<Usage | null>(null);

  const [liveText, setLiveText] = useState("");
  const [interimText, setInterimText] = useState("");
  const [liveLang, setLiveLang] = useState("pt-BR");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const recordingRef = useRef(false);

  async function loadUsage() {
    try {
      const res = await fetch("/api/usage");
      if (res.ok) setUsage(await res.json());
    } catch {
      // silencioso
    }
  }

  useEffect(() => {
    loadUsage();
    // Defaults inteligentes pelo idioma do navegador
    setLiveLang(defaultLiveLang());
    setTargetLanguage(defaultTargetLang());
  }, []);

  async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  function setAudio(file: File) {
    setAudioFile(file);
    setAudioUrl(URL.createObjectURL(file));
    setTranscription("");
    setTranscriptionId(null);
    setSegments(null);
    setTranslation("");
    setSummary("");
    setDetectedLanguage("");
    setError("");
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setLiveText("");
      setInterimText("");
      setAudio(file);
    }
  }

  async function startRecording() {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "audio/mp4";
      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const ext = mimeType.includes("webm") ? "webm" : "mp4";
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const file = new File([blob], `gravacao.${ext}`, { type: mimeType });
        setAudio(file);
        stream.getTracks().forEach((t) => t.stop());
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setRecording(true);
      recordingRef.current = true;
      startLivePreview();
    } catch {
      setError("Não foi possível acessar o microfone. Verifique as permissões.");
    }
  }

  function startLivePreview() {
    const recognition = createSpeechRecognition();
    if (!recognition) return; // navegador sem suporte — segue só com Whisper

    setLiveText("");
    setInterimText("");

    recognition.lang = liveLang;
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          setLiveText((prev) => (prev + " " + result[0].transcript).trim());
        } else {
          interim += result[0].transcript;
        }
      }
      setInterimText(interim);
    };

    recognition.onend = () => {
      if (recordingRef.current) {
        try {
          recognition.start();
        } catch {
          // já iniciado — ignora
        }
      }
    };

    recognition.onerror = () => {
      // erros na prévia não devem quebrar a gravação
    };

    try {
      recognition.start();
      recognitionRef.current = recognition;
    } catch {
      recognitionRef.current = null;
    }
  }

  function stopRecording() {
    recordingRef.current = false;
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setInterimText("");
    mediaRecorderRef.current?.stop();
    setRecording(false);
  }

  async function transcribe() {
    if (!audioFile) return;
    setLoadingTranscribe(true);
    setError("");
    setTranscription("");
    setTranslation("");
    setSummary("");

    try {
      const formData = new FormData();
      formData.append("audio", audioFile);

      const res = await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      setTranscription(data.text);
      setTranscriptionId(data.id ?? null);
      setSegments(data.segments ?? null);
      setDetectedLanguage(data.language ?? "");
      // Se o áudio já está no idioma do usuário, sugere outro destino
      setTargetLanguage(defaultTargetLang(data.language));
      loadUsage();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao transcrever.");
    } finally {
      setLoadingTranscribe(false);
    }
  }

  async function translate() {
    if (!transcription) return;
    setLoadingTranslate(true);
    setError("");

    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: transcription,
          targetLanguage,
          transcriptionId,
        }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      setTranslation(data.translation);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao traduzir.");
    } finally {
      setLoadingTranslate(false);
    }
  }

  async function summarize() {
    if (!transcription) return;
    setLoadingSummary(true);
    setError("");

    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: transcription, transcriptionId }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      setSummary(data.summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao resumir.");
    } finally {
      setLoadingSummary(false);
    }
  }

  function copy(text: string) {
    navigator.clipboard.writeText(text);
  }

  function exportTXT() {
    downloadFile(`${baseName(audioFile?.name ?? null)}.txt`, transcription);
  }

  function exportSRT() {
    if (!segments?.length) return;
    downloadFile(
      `${baseName(audioFile?.name ?? null)}.srt`,
      toSRT(segments),
      "application/x-subrip"
    );
  }

  const usagePct = usage
    ? Math.min(100, (usage.usedMinutes / usage.limitMinutes) * 100)
    : 0;

  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <LogoIcon className="shadow-primary/25 size-12 shrink-0 rounded-2xl shadow-lg" />
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              voz<span className="text-primary">ly</span>
            </h1>
            <p className="text-muted-foreground mt-0.5">
              Envie ou grave um áudio, transcreva com IA e traduza.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/historico">
              <History /> Histórico
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/planos">
              <CreditCard /> Planos
            </Link>
          </Button>
          <Button variant="ghost" size="sm" onClick={logout}>
            <LogOut /> Sair
          </Button>
        </div>
      </header>

      <div className="flex flex-col gap-5">
        {usage && (
          <Card>
            <CardContent className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  Plano <Badge variant="secondary">{usage.planName}</Badge>
                </span>
                <span className="text-muted-foreground">
                  {usage.usedMinutes} / {usage.limitMinutes} min usados
                </span>
              </div>
              <div className="bg-muted h-2 w-full overflow-hidden rounded-full">
                <div
                  className={
                    usagePct >= 90
                      ? "bg-destructive h-full rounded-full transition-all"
                      : "bg-primary h-full rounded-full transition-all"
                  }
                  style={{ width: `${usagePct}%` }}
                />
              </div>
              {usage.plan === "free" && usagePct >= 80 && (
                <p className="text-muted-foreground text-xs">
                  Quase no limite —{" "}
                  <Link href="/planos" className="underline">
                    faça upgrade
                  </Link>{" "}
                  para continuar transcrevendo.
                </p>
              )}
            </CardContent>
          </Card>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertTitle>Erro</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2.5">
              <span className="bg-primary/10 text-primary flex size-7 items-center justify-center rounded-full text-sm font-bold">
                1
              </span>
              Áudio
            </CardTitle>
            <CardDescription>
              Faça upload de um arquivo ou grave pelo microfone.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={recording}
              >
                <FolderOpen /> Escolher arquivo
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*,video/mp4,video/webm"
                onChange={handleFileChange}
                hidden
              />
              {!recording ? (
                <div className="flex items-center gap-2">
                  <Button variant="outline" onClick={startRecording}>
                    <Mic /> Gravar
                  </Button>
                  <Select value={liveLang} onValueChange={setLiveLang}>
                    <SelectTrigger size="sm" className="w-36">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {LIVE_LANGUAGES.map((l) => (
                        <SelectItem key={l.code} value={l.code}>
                          {l.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <Button variant="destructive" onClick={stopRecording}>
                  <Square className="animate-pulse" /> Parar gravação
                </Button>
              )}
              {audioFile && (
                <span className="text-muted-foreground text-sm">
                  {audioFile.name}
                </span>
              )}
            </div>
            {(recording || liveText) && (
              <div className="border-primary/20 bg-primary/[0.04] rounded-lg border p-4">
                <div className="mb-2 flex items-center gap-2">
                  {recording && (
                    <span className="bg-destructive size-2 animate-pulse rounded-full" />
                  )}
                  <span className="text-primary text-xs font-semibold tracking-wide uppercase">
                    {recording ? "Transcrevendo ao vivo…" : "Prévia da gravação"}
                  </span>
                </div>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                  {liveText}
                  {interimText && (
                    <span className="text-muted-foreground italic">
                      {" "}
                      {interimText}
                    </span>
                  )}
                  {recording && !liveText && !interimText && (
                    <span className="text-muted-foreground italic">
                      Fale algo no microfone…
                    </span>
                  )}
                </p>
                {!recording && liveText && (
                  <p className="text-muted-foreground mt-2 text-xs">
                    Prévia gerada pelo navegador — clique em Transcrever para a
                    versão precisa (Whisper).
                  </p>
                )}
              </div>
            )}
            {audioUrl && <audio controls src={audioUrl} className="w-full" />}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2.5">
              <span className="bg-primary/10 text-primary flex size-7 items-center justify-center rounded-full text-sm font-bold">
                2
              </span>
              Transcrição
            </CardTitle>
            <CardDescription>
              Whisper detecta o idioma automaticamente.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <Button
                onClick={transcribe}
                disabled={!audioFile || loadingTranscribe || recording}
              >
                {loadingTranscribe ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <Sparkles />
                )}
                Transcrever
              </Button>
              {detectedLanguage && (
                <Badge variant="secondary">
                  idioma detectado: {detectedLanguage}
                </Badge>
              )}
            </div>
            {transcription && (
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-muted-foreground text-sm">
                    Resultado
                  </span>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="sm" onClick={exportTXT}>
                      <Download /> TXT
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={exportSRT}
                      disabled={!segments?.length}
                      title={
                        segments?.length
                          ? "Legendas com timestamps"
                          : "Sem timestamps disponíveis"
                      }
                    >
                      <FileText /> SRT
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copy(transcription)}
                    >
                      <Copy /> Copiar
                    </Button>
                  </div>
                </div>
                <div className="bg-primary/[0.03] border-primary/15 rounded-lg border p-4 text-sm leading-relaxed whitespace-pre-wrap">
                  {transcription}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={summarize}
                    disabled={loadingSummary}
                  >
                    {loadingSummary ? (
                      <Loader2 className="animate-spin" />
                    ) : (
                      <ListChecks />
                    )}
                    Resumir com IA
                  </Button>
                </div>
                {summary && (
                  <div className="border-primary/20 bg-primary/[0.04] rounded-lg border p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-primary text-xs font-semibold tracking-wide uppercase">
                        Resumo
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copy(summary)}
                      >
                        <Copy /> Copiar
                      </Button>
                    </div>
                    <div className="text-sm leading-relaxed whitespace-pre-wrap">
                      {summary}
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2.5">
              <span className="bg-primary/10 text-primary flex size-7 items-center justify-center rounded-full text-sm font-bold">
                3
              </span>
              Tradução
            </CardTitle>
            <CardDescription>
              Escolha o idioma de destino e traduza a transcrição.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <Select value={targetLanguage} onValueChange={setTargetLanguage}>
                <SelectTrigger className="w-52">
                  <SelectValue placeholder="Idioma de destino" />
                </SelectTrigger>
                <SelectContent>
                  {LANGUAGES.map((l) => (
                    <SelectItem key={l.code} value={l.code}>
                      {l.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                onClick={translate}
                disabled={!transcription || loadingTranslate}
              >
                {loadingTranslate ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <Languages />
                )}
                Traduzir
              </Button>
            </div>
            {translation && (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground text-sm">
                    Tradução ({targetLanguage})
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copy(translation)}
                  >
                    <Copy /> Copiar
                  </Button>
                </div>
                <div className="bg-primary/[0.03] border-primary/15 rounded-lg border p-4 text-sm leading-relaxed whitespace-pre-wrap">
                  {translation}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
