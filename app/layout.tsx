import type { Metadata } from "next";
import "./globals.css";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "Vozly — Transcrição e tradução de áudio com IA",
    template: "%s | Vozly",
  },
  description:
    "Transforme áudio em texto com IA: transcrição automática, tradução para 12 idiomas, resumos inteligentes e legendas SRT. Comece grátis.",
  keywords: [
    "transcrição de áudio",
    "transcrever áudio online",
    "áudio para texto",
    "tradução de áudio",
    "legendas SRT",
    "transcrição com IA",
    "whisper",
    "transcrever reunião",
  ],
  authors: [{ name: "Vozly" }],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: APP_URL,
    siteName: "Vozly",
    title: "Vozly — Transcreva e traduza áudios com IA em segundos",
    description:
      "Transcrição automática, tradução para 12 idiomas, resumos com IA e legendas SRT. Comece grátis.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Vozly — Transcreva e traduza áudios com IA",
    description:
      "Transcrição automática, tradução para 12 idiomas, resumos com IA e legendas SRT.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-svh antialiased">{children}</body>
    </html>
  );
}
