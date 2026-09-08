import { ImageResponse } from "next/og";
import { getAppIconDataUri } from "@/lib/app-icon";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={getAppIconDataUri()}
        width={size.width}
        height={size.height}
        style={{ borderRadius: "50%", objectFit: "cover" }}
        alt=""
      />
    ),
    size
  );
}
