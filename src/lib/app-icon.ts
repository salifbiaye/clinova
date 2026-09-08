import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";

let cached: string | null = null;

/** Data URI du logo source (public/favicon.png), pour être intégré dans les routes next/og ImageResponse. */
export function getAppIconDataUri(): string {
  if (!cached) {
    const bytes = readFileSync(path.join(process.cwd(), "public", "favicon.png"));
    cached = `data:image/png;base64,${bytes.toString("base64")}`;
  }
  return cached;
}
