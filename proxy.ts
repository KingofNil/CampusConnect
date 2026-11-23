import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_SESSION, lireJeton } from "@/lib/auth/jeton";

// Vérification rapide (optimiste) avant d'afficher l'espace école :
// sans session valide, on renvoie vers /connexion. Les pages et les actions
// revérifient la session côté serveur (lib/auth/session.ts).
export async function proxy(request: NextRequest) {
  const session = await lireJeton(request.cookies.get(COOKIE_SESSION)?.value);
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/gestion") && !session)
    return NextResponse.redirect(new URL("/connexion", request.url));

  if (pathname === "/connexion" && session)
    return NextResponse.redirect(new URL("/gestion", request.url));

  return NextResponse.next();
}

export const config = {
  matcher: ["/gestion/:path*", "/connexion"],
};
