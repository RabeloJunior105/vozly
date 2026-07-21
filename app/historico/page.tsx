"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileText,
  Loader2,
  Search,
  Trash2,
} from "lucide-react";

import { baseName, downloadFile, toSRT, type Segment } from "@/lib/export";
import { createClient } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type Row = {
  id: string;
  file_name: string | null;
  duration_seconds: number;
  detected_language: string | null;
  transcript: string | null;
  translation: string | null;
  target_language: string | null;
  summary: string | null;
  segments: Segment[] | null;
  created_at: string;
};

export default function HistoricoPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from("transcriptions")
        .select(
          "id, file_name, duration_seconds, detected_language, transcript, translation, target_language, summary, segments, created_at"
        )
        .order("created_at", { ascending: false })
        .limit(200);
      setRows((data as Row[]) ?? []);
      setLoading(false);
    })();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.file_name?.toLowerCase().includes(q) ||
        r.transcript?.toLowerCase().includes(q)
    );
  }, [rows, query]);

  async function remove(id: string) {
    const supabase = createClient();
    await supabase.from("transcriptions").delete().eq("id", id);
    setRows((prev) => prev.filter((r) => r.id !== id));
  }

  function fmtDate(iso: string) {
    return new Date(iso).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function fmtDuration(seconds: number) {
    const m = Math.floor(seconds / 60);
    const s = Math.round(seconds % 60);
    return m > 0 ? `${m}min ${s}s` : `${s}s`;
  }

  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <header className="mb-8">
        <Button variant="ghost" size="sm" asChild className="mb-3 -ml-2">
          <Link href="/app">
            <ArrowLeft /> Voltar ao app
          </Link>
        </Button>
        <h1 className="text-3xl font-extrabold tracking-tight">Histórico</h1>
        <p className="text-muted-foreground mt-1">
          Suas transcrições ficam salvas aqui — busque, exporte ou apague.
        </p>
      </header>

      <div className="relative mb-6">
        <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
        <Input
          placeholder="Buscar por nome do arquivo ou conteúdo…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-9"
        />
      </div>

      {loading ? (
        <div className="text-muted-foreground flex items-center justify-center gap-2 py-16">
          <Loader2 className="animate-spin" /> Carregando…
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="text-muted-foreground py-12 text-center">
            {rows.length === 0
              ? "Nenhuma transcrição ainda — faça a primeira no app!"
              : "Nada encontrado para essa busca."}
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((r) => {
            const open = openId === r.id;
            return (
              <Card key={r.id}>
                <CardHeader
                  className="cursor-pointer select-none"
                  onClick={() => setOpenId(open ? null : r.id)}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <CardTitle className="truncate text-base">
                        {r.file_name ?? "Sem nome"}
                      </CardTitle>
                      <CardDescription className="mt-1 flex flex-wrap items-center gap-2">
                        <span>{fmtDate(r.created_at)}</span>
                        <span>·</span>
                        <span>{fmtDuration(r.duration_seconds)}</span>
                        {r.detected_language && (
                          <Badge variant="secondary">
                            {r.detected_language}
                          </Badge>
                        )}
                        {r.summary && (
                          <Badge variant="outline">resumo</Badge>
                        )}
                        {r.translation && (
                          <Badge variant="outline">
                            traduzido · {r.target_language}
                          </Badge>
                        )}
                      </CardDescription>
                    </div>
                    {open ? (
                      <ChevronUp className="text-muted-foreground size-5 shrink-0" />
                    ) : (
                      <ChevronDown className="text-muted-foreground size-5 shrink-0" />
                    )}
                  </div>
                </CardHeader>
                {open && (
                  <CardContent className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          downloadFile(
                            `${baseName(r.file_name)}.txt`,
                            r.transcript ?? ""
                          )
                        }
                      >
                        <Download /> TXT
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={!r.segments?.length}
                        onClick={() =>
                          r.segments?.length &&
                          downloadFile(
                            `${baseName(r.file_name)}.srt`,
                            toSRT(r.segments),
                            "application/x-subrip"
                          )
                        }
                      >
                        <FileText /> SRT
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          navigator.clipboard.writeText(r.transcript ?? "")
                        }
                      >
                        <Copy /> Copiar
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive ml-auto"
                        onClick={() => remove(r.id)}
                      >
                        <Trash2 /> Apagar
                      </Button>
                    </div>
                    <div className="bg-primary/[0.03] border-primary/15 max-h-64 overflow-y-auto rounded-lg border p-4 text-sm leading-relaxed whitespace-pre-wrap">
                      {r.transcript}
                    </div>
                    {r.summary && (
                      <div className="border-primary/20 bg-primary/[0.04] rounded-lg border p-4">
                        <span className="text-primary mb-2 block text-xs font-semibold tracking-wide uppercase">
                          Resumo
                        </span>
                        <div className="text-sm leading-relaxed whitespace-pre-wrap">
                          {r.summary}
                        </div>
                      </div>
                    )}
                    {r.translation && (
                      <div className="bg-muted/40 rounded-lg border p-4">
                        <span className="text-muted-foreground mb-2 block text-xs font-semibold tracking-wide uppercase">
                          Tradução · {r.target_language}
                        </span>
                        <div className="text-sm leading-relaxed whitespace-pre-wrap">
                          {r.translation}
                        </div>
                      </div>
                    )}
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </main>
  );
}
