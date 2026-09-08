import { ImageResponse } from "next/og";
import { getAppIconDataUri } from "@/lib/app-icon";

export async function GET() {
  return new ImageResponse(
    (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={getAppIconDataUri()}
        width={192}
        height={192}
        style={{ borderRadius: "50%", objectFit: "cover" }}
        alt=""
      />
    ),
    { width: 192, height: 192 }
  );
}
