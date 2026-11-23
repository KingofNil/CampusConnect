import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_SESSION, lireJeton } from "@/lib/auth/jeton";
import { espaceDuRole, estPersonnelEcole } from "@/lib/roles";

// Aiguillage rapide (optimiste) selon la session :
//   /offres     → tout compte connecté (sinon connexion étudiant)
//   /entreprise → comptes entreprise
//   /gestion    → comptes école et admin
//   /connexion  → déjà connecté : renvoi vers son espace
// Les pages, actions et routes API revérifient la session et le rôle en base.
export async function proxy(request: NextRequest) {
  const session = await lireJeton(request.cookies.get(COOKIE_SESSION)?.value);
  const { pathname } = request.nextUrl;
  const vers = (chemin: string) => NextResponse.redirect(new URL(chemin, request.url));

  if (pathname.startsWith("/connexion"))
    return session ? vers(espaceDuRole(session.role)) : NextResponse.next();

  if (!session) return vers(pathname.startsWith("/offres") ? "/connexion/etudiant" : "/connexion");

  if (pathname.startsWith("/gestion") && !estPersonnelEcole(session.role))
    return vers(espaceDuRole(session.role));
  if (pathname.startsWith("/entreprise") && session.role !== "entreprise")
    return vers(espaceDuRole(session.role));

  return NextResponse.next();
}

export const config = {
  matcher: ["/gestion/:path*", "/entreprise/:path*", "/offres/:path*", "/connexion/:path*"],
};
