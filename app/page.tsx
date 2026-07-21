import type { Metadata } from "next";
import Link from "next/link";
import {
  Check,
  FileText,
  Globe,
  ListChecks,
  Mic,
  ShieldCheck,
  Zap,
} from "lucide-react";

import { PLANS, formatPrice } from "@/lib/plans";
import { Logo, LogoIcon } from "@/components/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Vozly — Transcreva e traduza áudios com IA em segundos",
  description:
    "Transforme áudio em texto com precisão de IA: transcrição automática, tradução para 12 idiomas, resumos inteligentes e legendas SRT. Comece grátis.",
  alternates: { canonical: "/" },
};

const FEATURES = [
  {
    icon: Mic,
    title: "Transcrição precisa",
    text: "Whisper da OpenAI com detecção automática de idioma. Envie arquivos ou grave direto do navegador com prévia em tempo real.",
  },
  {
    icon: Globe,
    title: "Tradução em 12 idiomas",
    text: "Português, inglês, espanhol, japonês e mais — tradução profissional com um clique.",
  },
  {
    icon: ListChecks,
    title: "Resumos com IA",
    text: "Resumo, tópicos principais e action items extraídos automaticamente de reuniões e entrevistas.",
  },
  {
    icon: FileText,
    title: "Exporte TXT e SRT",
    text: "Baixe a transcrição em texto puro ou legendas com timestamps prontas para vídeo.",
  },
  {
    icon: Zap,
    title: "Rápido de verdade",
    text: "Minutos de áudio viram texto em segundos. Sem instalar nada.",
  },
  {
    icon: ShieldCheck,
    title: "Seus dados protegidos",
    text: "Histórico privado por usuário, criptografia em trânsito e você pode apagar tudo quando quiser.",
  },
];

const FAQS = [
  {
    q: "Como funciona a transcrição de áudio do Vozly?",
    a: "Você envia um arquivo (MP3, WAV, M4A, WebM, MP4) ou grava pelo microfone. A IA Whisper da OpenAI converte a fala em texto com detecção automática de idioma, em segundos.",
  },
  {
    q: "O Vozly é gratuito?",
    a: "Sim — o plano Free inclui 10 minutos de transcrição por mês, sem cartão de crédito. Os planos Pro (R$ 19,90/mês, 300 min) e Business (R$ 49,90/mês, 1.500 min) atendem usos maiores.",
  },
  {
    q: "Para quais idiomas o Vozly traduz?",
    a: "Português, inglês, espanhol, francês, alemão, italiano, japonês, chinês, coreano, russo, árabe e hindi.",
  },
  {
    q: "Posso gerar legendas para vídeos?",
    a: "Sim. Toda transcrição pode ser exportada em SRT com timestamps, pronta para YouTube, cursos e redes sociais.",
  },
  {
    q: "Quais formatos de áudio são aceitos?",
    a: "MP3, WAV, M4A, WebM, OGG e MP4, com até 25 MB por arquivo.",
  },
];

export default function LandingPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: "Vozly",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        description:
          "Transcrição e tradução de áudio com IA: texto preciso, tradução em 12 idiomas, resumos e legendas SRT.",
        offers: Object.values(PLANS).map((p) => ({
          "@type": "Offer",
          name: `Plano ${p.name}`,
          price: (p.priceCents / 100).toFixed(2),
          priceCurrency: "BRL",
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQS.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
        <Logo />
        <nav className="flex items-center gap-2">
          <Button variant="ghost" asChild>
            <Link href="/planos">Planos</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/login">Entrar</Link>
          </Button>
          <Button asChild>
            <Link href="/login">Começar grátis</Link>
          </Button>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-3xl px-5 pt-16 pb-20 text-center">
          <Badge variant="secondary" className="mb-4">
            ✨ Whisper + GPT da OpenAI
          </Badge>
          <h1 className="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">
            Transforme áudio em texto{" "}
            <span className="text-primary">em segundos</span>
          </h1>
          <p className="text-muted-foreground mx-auto mt-4 max-w-xl text-lg text-balance">
            Transcrição com IA, tradução para 12 idiomas, resumos automáticos e
            legendas SRT. Grave ou envie um arquivo — o Vozly faz o resto.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" asChild>
              <Link href="/login">Começar grátis — 10 min/mês</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/planos">Ver planos</Link>
            </Button>
          </div>
          <p className="text-muted-foreground mt-3 text-xs">
            Sem cartão de crédito. Cancele quando quiser.
          </p>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-5xl px-5 pb-20">
          <h2 className="mb-8 text-center text-2xl font-bold tracking-tight">
            Tudo que você precisa para trabalhar com áudio
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <Card key={f.title}>
                <CardHeader>
                  <div className="bg-primary/10 text-primary mb-1 flex size-10 items-center justify-center rounded-lg">
                    <f.icon className="size-5" />
                  </div>
                  <CardTitle className="text-base">{f.title}</CardTitle>
                  <CardDescription>{f.text}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </section>

        {/* Como funciona */}
        <section className="mx-auto max-w-3xl px-5 pb-20">
          <h2 className="mb-8 text-center text-2xl font-bold tracking-tight">
            Como funciona
          </h2>
          <ol className="grid gap-4 sm:grid-cols-3">
            {[
              ["1", "Envie ou grave", "Arquivo de áudio/vídeo ou microfone, com prévia ao vivo."],
              ["2", "A IA transcreve", "Texto preciso com idioma detectado automaticamente."],
              ["3", "Traduza e exporte", "12 idiomas, resumo com IA, TXT e legendas SRT."],
            ].map(([n, title, text]) => (
              <li key={n} className="text-center">
                <span className="bg-primary text-primary-foreground mx-auto mb-3 flex size-9 items-center justify-center rounded-full font-bold">
                  {n}
                </span>
                <h3 className="font-semibold">{title}</h3>
                <p className="text-muted-foreground mt-1 text-sm">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Preços */}
        <section className="mx-auto max-w-5xl px-5 pb-20">
          <h2 className="mb-8 text-center text-2xl font-bold tracking-tight">
            Preços simples e honestos
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {Object.values(PLANS).map((plan) => {
              const highlighted = plan.code === "pro";
              return (
                <Card
                  key={plan.code}
                  className={
                    highlighted
                      ? "border-primary shadow-primary/15 relative shadow-xl"
                      : "relative"
                  }
                >
                  {highlighted && (
                    <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                      Mais popular
                    </Badge>
                  )}
                  <CardHeader>
                    <CardTitle>{plan.name}</CardTitle>
                    <CardDescription>{plan.description}</CardDescription>
                    <div className="mt-2">
                      <span className="text-3xl font-bold">
                        {plan.priceCents === 0
                          ? "R$ 0"
                          : formatPrice(plan.priceCents)}
                      </span>
                      <span className="text-muted-foreground text-sm">
                        /mês
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <ul className="flex flex-col gap-2.5">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-sm">
                          <Check className="text-primary mt-0.5 size-4 shrink-0" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                  <CardFooter>
                    <Button
                      className="w-full"
                      variant={highlighted ? "default" : "outline"}
                      asChild
                    >
                      <Link href={plan.code === "free" ? "/login" : "/planos"}>
                        {plan.code === "free"
                          ? "Começar grátis"
                          : `Assinar ${plan.name}`}
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-3xl px-5 pb-20">
          <h2 className="mb-8 text-center text-2xl font-bold tracking-tight">
            Perguntas frequentes
          </h2>
          <div className="flex flex-col gap-4">
            {FAQS.map((f) => (
              <Card key={f.q}>
                <CardHeader>
                  <CardTitle className="text-base">{f.q}</CardTitle>
                  <CardDescription className="leading-relaxed">
                    {f.a}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </section>

        {/* CTA final */}
        <section className="bg-primary text-primary-foreground">
          <div className="mx-auto max-w-3xl px-5 py-16 text-center">
            <h2 className="text-3xl font-extrabold tracking-tight">
              Pronto para transcrever?
            </h2>
            <p className="mt-2 opacity-80">
              Crie sua conta grátis e transcreva seu primeiro áudio em menos de
              um minuto.
            </p>
            <Button size="lg" variant="secondary" className="mt-6" asChild>
              <Link href="/login">Criar conta grátis</Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-8">
        <div className="flex items-center gap-2">
          <LogoIcon className="size-6" />
          <span className="text-muted-foreground text-sm">
            © {new Date().getFullYear()} Vozly
          </span>
        </div>
        <nav className="text-muted-foreground flex gap-5 text-sm">
          <Link href="/planos" className="hover:text-foreground">
            Planos
          </Link>
          <Link href="/login" className="hover:text-foreground">
            Entrar
          </Link>
        </nav>
      </footer>
    </>
  );
}
