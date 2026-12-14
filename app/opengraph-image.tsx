import { ImageResponse } from "next/og";

export const alt = "Alternatives to MEE6: free Discord bots that do it better";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: 80, background: "#0a0a0b", color: "#f5f5f7", fontFamily: "sans-serif" }}>
        <div style={{ fontSize: 30, color: "#a1a1a6", marginBottom: 20 }}>alternativestomee6.com</div>
        <div style={{ display: "flex", fontSize: 96, fontWeight: 700, letterSpacing: -3, lineHeight: 1 }}>
          Alternatives to&nbsp;<span style={{ color: "#ff6b61" }}>MEE6</span>
        </div>
        <div style={{ fontSize: 38, color: "#a1a1a6", marginTop: 28, maxWidth: 900 }}>
          Free Discord bots for leveling, moderation, tickets, welcome messages and everything else MEE6 charges for.
        </div>
      </div>
    ),
    size,
  );
}
