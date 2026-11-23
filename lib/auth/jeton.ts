// Jeton de session (JWT signé HS256). Sans dépendance à next/headers :
// utilisable dans proxy.ts comme dans le reste du serveur.
import { jwtVerify, SignJWT } from "jose";
import type { Role } from "@/lib/auth/utilisateurs";

export const COOKIE_SESSION = "cc_session";
export const DUREE_SESSION_S = 8 * 60 * 60; // 8 h

export type ContenuSession = { utilisateurId: number; role: Role };

function cle(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 32) return new TextEncoder().encode(secret);
  if (process.env.NODE_ENV === "production")
    throw new Error(
      "SESSION_SECRET manquant ou trop court (32 caractères minimum). Ajoute-le dans .env.production.",
    );
  // Développement uniquement : secret fixe pour ne pas bloquer `npm run dev`.
  return new TextEncoder().encode("dev-uniquement-ne-pas-utiliser-en-production-0000");
}

export async function signerSession(contenu: ContenuSession): Promise<string> {
  return new SignJWT({ role: contenu.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(contenu.utilisateurId))
    .setIssuedAt()
    .setExpirationTime(`${DUREE_SESSION_S}s`)
    .sign(cle());
}

// null si le jeton est absent, invalide ou expiré.
export async function lireJeton(jeton: string | undefined): Promise<ContenuSession | null> {
  if (!jeton) return null;
  try {
    const { payload } = await jwtVerify(jeton, cle(), { algorithms: ["HS256"] });
    const id = Number(payload.sub);
    const role = payload.role;
    if (!Number.isInteger(id) || (role !== "admin" && role !== "gestionnaire")) return null;
    return { utilisateurId: id, role };
  } catch {
    return null;
  }
}
