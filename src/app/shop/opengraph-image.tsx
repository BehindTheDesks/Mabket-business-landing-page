import { ImageResponse } from "next/og";

export const alt = "Mabket: Watch it. Love it. Buy it.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The site's display font; without a user agent Google Fonts serves a TTF, which ImageResponse can read
async function spaceGroteskBold(): Promise<ArrayBuffer | null> {
  try {
    const css = await (await fetch("https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@700")).text();
    const url = css.match(/src: url\((.+?)\)/)?.[1];
    return url ? await (await fetch(url)).arrayBuffer() : null;
  } catch {
    return null; // falls back to the default font
  }
}

// The /shop link-preview card, drawn in the page's brutalist style
export default async function Image() {
  const font = await spaceGroteskBold();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#F5F7FA", color: "#1A1A1A", fontWeight: 700, fontFamily: "Space Grotesk" }}>
        <div style={{ display: "flex", alignSelf: "flex-start", background: "#66A9FF", border: "5px solid #1A1A1A", borderRadius: 999, padding: "10px 28px", fontSize: 30, letterSpacing: 2, transform: "rotate(-3deg)" }}>
          SHOP FROM REELS
        </div>
        <div style={{ display: "flex", fontSize: 104, lineHeight: 1.05, marginTop: 40, letterSpacing: -3 }}>WATCH IT. LOVE IT.</div>
        <div style={{ display: "flex", marginTop: 16 }}>
          <div style={{ display: "flex", fontSize: 104, letterSpacing: -3, background: "#FFB800", border: "8px solid #1A1A1A", borderRadius: 999, padding: "0 40px", boxShadow: "10px 10px 0 #1A1A1A", transform: "rotate(-2deg)" }}>
            BUY IT.
          </div>
        </div>
        <div style={{ display: "flex", marginTop: 48, fontSize: 36, color: "#0052CC" }}>MABKET · Free on iOS and Android</div>
      </div>
    ),
    { ...size, fonts: font ? [{ name: "Space Grotesk", data: font, weight: 700 }] : undefined },
  );
}
