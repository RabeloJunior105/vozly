export type Segment = { start: number; end: number; text: string };

function srtTimestamp(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const ms = Math.round((seconds - Math.floor(seconds)) * 1000);
  const pad = (n: number, w = 2) => String(n).padStart(w, "0");
  return `${pad(h)}:${pad(m)}:${pad(s)},${pad(ms, 3)}`;
}

/** Converte segmentos do Whisper em legenda SRT. */
export function toSRT(segments: Segment[]): string {
  return segments
    .map(
      (seg, i) =>
        `${i + 1}\n${srtTimestamp(seg.start)} --> ${srtTimestamp(seg.end)}\n${seg.text}\n`
    )
    .join("\n");
}

/** Dispara download de um arquivo de texto no navegador. */
export function downloadFile(
  filename: string,
  content: string,
  mime = "text/plain"
) {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function baseName(fileName: string | null): string {
  if (!fileName) return "transcricao";
  return fileName.replace(/\.[^.]+$/, "") || "transcricao";
}
