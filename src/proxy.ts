import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

// Routes accessibles sans session, qui redirigent vers /dashboard si déjà connecté.
const PUBLIC_ROUTES = ["/login", "/forgot-password"];
// Routes accessibles sans session, mais qui ne redirigent jamais un utilisateur déjà connecté
// (ex. reset-password via lien email, utilisable même si une autre session est active).
const AUTH_FLOW_ROUTES = ["/reset-password"];
// Images générées par Next (aperçu des liens partagés, icônes) : sans extension dans l'URL, donc
// non exclues par le matcher ; elles doivent rester publiques pour WhatsApp, Facebook, etc.
const METADATA_ROUTES = ["/opengraph-image", "/twitter-image", "/icon", "/apple-icon"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPublicRoute = PUBLIC_ROUTES.includes(pathname);
  const isAuthFlowRoute =
    AUTH_FLOW_ROUTES.includes(pathname) || METADATA_ROUTES.some((r) => pathname === r || pathname.startsWith(r + "/"));
  const sessionCookie = getSessionCookie(request);

  if (!sessionCookie && !isPublicRoute && !isAuthFlowRoute) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  if (sessionCookie && isPublicRoute) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  return NextResponse.next();
}

export const config = {
  // Exclut aussi les fichiers statiques servis depuis /public (images, favicon, etc.) :
  // sans ça, une requête pour /login-image.png par ex. serait interceptée et redirigée
  // vers /login au lieu de servir le fichier.
  matcher: ["/((?!api|_next/static|_next/image|.*\\.[\\w]+$).*)"],
};
