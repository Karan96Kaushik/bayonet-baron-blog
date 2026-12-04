import { renderOg, ogSize } from "@/lib/og";

export const runtime = "nodejs";
export const alt = "Oki — field notes by Karan Kaushik";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOg({
    title: "Field notes on systems that think.",
    kicker: "LONDON",
    footer: "Karan Kaushik",
  });
}
