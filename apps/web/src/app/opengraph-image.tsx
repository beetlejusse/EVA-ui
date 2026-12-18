import { ImageResponse } from "next/og";

import { siteConfig } from "@/config/site";

export const alt = `${siteConfig.name} — ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "80px",
        background: "linear-gradient(135deg, #0b0b0f 0%, #17121f 55%, #0b0b0f 100%)",
        color: "white",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: 18,
            background: "rgba(139,92,246,0.18)",
            border: "2px solid rgba(139,92,246,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 34,
            fontWeight: 700,
            color: "#a78bfa",
          }}
        >
          E
        </div>
        <div style={{ fontSize: 40, fontWeight: 700 }}>EvaUI</div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ fontSize: 74, fontWeight: 800, lineHeight: 1.02, maxWidth: 900 }}>
          Own your components.
        </div>
        <div style={{ fontSize: 30, color: "#a1a1aa", maxWidth: 820 }}>
          A copy-paste UI library distributed through the shadcn registry.
        </div>
      </div>

      <div
        style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 26, color: "#c4b5fd" }}
      >
        <span style={{ fontFamily: "monospace" }}>bunx shadcn@latest add @evaui/button</span>
      </div>
    </div>,
    size
  );
}
