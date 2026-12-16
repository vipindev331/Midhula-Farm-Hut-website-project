import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// Share image for WhatsApp, Instagram and other link previews.
export const alt = "Midhula Farm Hut · Farm-bred guppies from Thrissur, Kerala";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const mark = await readFile(join(process.cwd(), "assets/og-badge.png"));
  const src = `data:image/png;base64,${mark.toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 64,
          padding: "0 90px",
          color: "#d9d9e0",
          background:
            "radial-gradient(circle at 78% 35%, rgba(47,111,214,0.35), transparent 55%), radial-gradient(circle at 10% 90%, rgba(160,16,110,0.4), transparent 50%), #0a0a0f",
        }}
      >
        <img src={src} width={360} height={360} alt="" />
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ fontSize: 30, letterSpacing: 8, color: "#ee7bbb" }}>THRISSUR · KERALA</div>
          <div style={{ fontSize: 78, fontWeight: 800, lineHeight: 1.05, marginTop: 16, color: "#ffffff" }}>
            Midhula Farm Hut
          </div>
          <div style={{ fontSize: 36, marginTop: 20, color: "#a3a3b0" }}>
            Farm-bred guppies, swordtails and fish food. Order on WhatsApp.
          </div>
        </div>
      </div>
    ),
    size,
  );
}
