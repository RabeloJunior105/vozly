/**
 * Defaults inteligentes de idioma a partir do locale do navegador.
 */

/** Locale do navegador (ex.: "pt-BR") → código da prévia ao vivo. */
const LIVE_BY_PREFIX: Record<string, string> = {
  pt: "pt-BR",
  en: "en-US",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
  it: "it-IT",
  ja: "ja-JP",
};

/** Prefixo do locale → idioma de destino da tradução (labels do app). */
const TARGET_BY_PREFIX: Record<string, string> = {
  pt: "Português (Brasil)",
  en: "Inglês",
  es: "Espanhol",
  fr: "Francês",
  de: "Alemão",
  it: "Italiano",
  ja: "Japonês",
  zh: "Chinês (Mandarim)",
  ko: "Coreano",
  ru: "Russo",
  ar: "Árabe",
  hi: "Hindi",
};

/** Nome do idioma retornado pelo Whisper (inglês) → prefixo de locale. */
const WHISPER_TO_PREFIX: Record<string, string> = {
  portuguese: "pt",
  english: "en",
  spanish: "es",
  french: "fr",
  german: "de",
  italian: "it",
  japanese: "ja",
  chinese: "zh",
  korean: "ko",
  russian: "ru",
  arabic: "ar",
  hindi: "hi",
};

export function browserPrefix(): string {
  if (typeof navigator === "undefined") return "pt";
  return (navigator.language || "pt-BR").slice(0, 2).toLowerCase();
}

/** Idioma da prévia ao vivo baseado no navegador. */
export function defaultLiveLang(): string {
  return LIVE_BY_PREFIX[browserPrefix()] ?? "pt-BR";
}

/**
 * Idioma de destino padrão da tradução:
 * o idioma do usuário — e, se o áudio já estiver nesse idioma,
 * cai para inglês (ou português, se o usuário for anglófono).
 */
export function defaultTargetLang(detectedByWhisper?: string): string {
  const userPrefix = browserPrefix();
  const userTarget = TARGET_BY_PREFIX[userPrefix] ?? "Português (Brasil)";

  if (!detectedByWhisper) return userTarget;

  const detectedPrefix =
    WHISPER_TO_PREFIX[detectedByWhisper.toLowerCase()] ?? null;

  if (detectedPrefix === userPrefix) {
    return userPrefix === "en" ? "Português (Brasil)" : "Inglês";
  }
  return userTarget;
}
