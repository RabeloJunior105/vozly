"use client";

import { useRef, useState } from "react";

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
];

export default function Home() {
  const [audioFile, setAudioFile] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [recording, setRecording] = useState(false);
  const [transcription, setTranscription] = useState("");
  const [detectedLanguage, setDetectedLanguage] = useState("");
  const [translation, setTranslation] = useState("");
  const [targetLanguage, setTargetLanguage] = useState("Inglês");
  const [loadingTranscribe, setLoadingTranscribe] = useState(false);
  const [loadingTranslate, setLoadingTranslate] = useState(false);
  const [error, setError] = useState("");

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const fileInputRef = useRef(null);

  function setAudio(file) {
    setAudioFile(file);
    setAudioUrl(URL.createObjectURL(file));
    setTranscription("");
    setTranslation("");
    setDetectedLanguage("");
    setError("");
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (file) setAudio(file);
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
    } catch {
      setError("Não foi possível acessar o microfone. Verifique as permissões.");
    }
  }

  function stopRecording() {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  }

  async function transcribe() {
    if (!audioFile) return;
    setLoadingTranscribe(true);
    setError("");
    setTranscription("");
    setTranslation("");

    try {
      const formData = new FormData();
      formData.append("audio", audioFile);

      const res = await fetch("/api/transcribe", { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      setTranscription(data.text);
      setDetectedLanguage(data.language || "");
    } catch (err) {
      setError(err.message || "Erro ao transcrever.");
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
        body: JSON.stringify({ text: transcription, targetLanguage }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      setTranslation(data.translation);
    } catch (err) {
      setError(err.message || "Erro ao traduzir.");
    } finally {
      setLoadingTranslate(false);
    }
  }

  function copy(text) {
    navigator.clipboard.writeText(text);
  }

  return (
    <main className="container">
      <header>
        <h1>🎙️ Transcritor de Áudio</h1>
        <p>Envie ou grave um áudio, transcreva com IA e traduza para vários idiomas.</p>
      </header>

      {error && <div className="error">⚠️ {error}</div>}

      <section className="card">
        <h2>1. Áudio</h2>
        <div className="input-row">
          <button
            className="btn btn-secondary"
            onClick={() => fileInputRef.current?.click()}
            disabled={recording}
          >
            📁 Escolher arquivo
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*,video/mp4,video/webm"
            onChange={handleFileChange}
            hidden
          />
          {!recording ? (
            <button className="btn btn-secondary" onClick={startRecording}>
              🎤 Gravar
            </button>
          ) : (
            <button className="btn btn-danger" onClick={stopRecording}>
              <span className="recording-dot" /> Parar gravação
            </button>
          )}
          {audioFile && <span className="file-name">{audioFile.name}</span>}
        </div>
        {audioUrl && <audio controls src={audioUrl} />}
      </section>

      <section className="card">
        <h2>2. Transcrição</h2>
        <div className="input-row" style={{ marginBottom: 16 }}>
          <button
            className="btn btn-primary"
            onClick={transcribe}
            disabled={!audioFile || loadingTranscribe || recording}
          >
            {loadingTranscribe ? <span className="spinner" /> : "✨"} Transcrever
          </button>
          {detectedLanguage && (
            <span className="badge">idioma detectado: {detectedLanguage}</span>
          )}
        </div>
        {transcription && (
          <>
            <div className="result-header">
              <span className="file-name">Resultado</span>
              <button className="copy-btn" onClick={() => copy(transcription)}>
                Copiar
              </button>
            </div>
            <div className="result-box">{transcription}</div>
          </>
        )}
      </section>

      <section className="card">
        <h2>3. Tradução</h2>
        <div className="input-row" style={{ marginBottom: 16 }}>
          <select
            value={targetLanguage}
            onChange={(e) => setTargetLanguage(e.target.value)}
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
          <button
            className="btn btn-primary"
            onClick={translate}
            disabled={!transcription || loadingTranslate}
          >
            {loadingTranslate ? <span className="spinner" /> : "🌐"} Traduzir
          </button>
        </div>
        {translation && (
          <>
            <div className="result-header">
              <span className="file-name">Tradução ({targetLanguage})</span>
              <button className="copy-btn" onClick={() => copy(translation)}>
                Copiar
              </button>
            </div>
            <div className="result-box">{translation}</div>
          </>
        )}
      </section>
    </main>
  );
}
