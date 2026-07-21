import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Vozly — Transcreva e traduza áudios com IA";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #1D4ED8 0%, #2563EB 55%, #3B82F6 100%)",
          color: "#fff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <div
            style={{
              width: 120,
              height: 120,
              borderRadius: 30,
              background: "rgba(255,255,255,0.16)",
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-start",
              gap: 9,
              padding: "0 22px",
            }}
          >
            <div style={{ width: 10, height: 36, borderRadius: 5, background: "#fff" }} />
            <div style={{ width: 10, height: 66, borderRadius: 5, background: "#fff" }} />
            <div style={{ width: 10, height: 90, borderRadius: 5, background: "#BFDBFE" }} />
            <div style={{ width: 10, height: 66, borderRadius: 5, background: "#fff" }} />
            <div style={{ width: 10, height: 36, borderRadius: 5, background: "#fff" }} />
          </div>
          <div style={{ fontSize: 110, fontWeight: 800, display: "flex" }}>
            vozly
          </div>
        </div>
        <div style={{ fontSize: 38, marginTop: 34, opacity: 0.92, display: "flex" }}>
          Transcreva e traduza áudios com IA em segundos
        </div>
        <div style={{ fontSize: 26, marginTop: 18, opacity: 0.7, display: "flex" }}>
          Transcrição · Tradução em 12 idiomas · Resumos · Legendas SRT
        </div>
      </div>
    ),
    size
  );
}
