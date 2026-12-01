import { ImageResponse } from "next/og";
import { appIconElement } from "@/lib/app-icon-element";

export async function GET() {
  return new ImageResponse(appIconElement(512, { inset: 0.14 }), { width: 512, height: 512 });
}
