import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

export async function renderOg({
  title,
  kicker,
  footer,
}: {
  title: string;
  kicker: string;
  footer: string;
}) {
  const [serif, sans] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/Fraunces-500-Italic.woff")),
    readFile(join(process.cwd(), "assets/fonts/Outfit-400.woff")),
  ]);
  const fontSize = title.length > 70 ? 52 : title.length > 42 ? 64 : 78;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#0c0b09",
          color: "#f3eee6",
        }}
      >
        <div style={{ width: 18, height: "100%", background: "#ff6a45" }} />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            flex: 1,
            padding: "64px 68px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontFamily: "Outfit", fontSize: 22, letterSpacing: 6, color: "#ff6a45" }}>OKI</div>
            <div style={{ fontFamily: "Outfit", fontSize: 20, letterSpacing: 3, color: "#c3b7a6" }}>{kicker}</div>
          </div>
          <div
            style={{
              fontFamily: "Fraunces",
              fontStyle: "italic",
              fontSize,
              lineHeight: 1.02,
              letterSpacing: -1.5,
              maxWidth: 980,
            }}
          >
            {title}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "Outfit", fontSize: 22, color: "#c3b7a6" }}>
            <div>{footer}</div>
            <div>blog.bayonetbaron.world</div>
          </div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Fraunces", data: serif, style: "italic", weight: 500 },
        { name: "Outfit", data: sans, style: "normal", weight: 400 },
      ],
    },
  );
}
