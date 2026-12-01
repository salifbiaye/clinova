import { ImageResponse } from "next/og";
import { appIconElement } from "@/lib/app-icon-element";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(appIconElement(size.width, { inset: 0.04, radius: 14 }), size);
}
