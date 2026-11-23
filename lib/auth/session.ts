import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  COOKIE_SESSION,
  DUREE_SESSION_S,
  lireJeton,
  signerSession,
  type ContenuSession,
} from "@/lib/auth/jeton";
import { trouverUtilisateur, type Utilisateur } from "@/lib/auth/utilisateurs";

export async function ouvrirSession(contenu: ContenuSession) {
  (await cookies()).set(COOKIE_SESSION, await signerSession(contenu), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DUREE_SESSION_S,
  });
}

export async function fermerSession() {
  (await cookies()).delete(COOKIE_SESSION);
}

// Utilisateur connecté, relu dans la liste des comptes : un compte supprimé
// perd l'accès même si son cookie est encore valide. null si personne.
export async function utilisateurConnecte(): Promise<Utilisateur | null> {
  const session = await lireJeton((await cookies()).get(COOKIE_SESSION)?.value);
  if (!session) return null;
  return trouverUtilisateur(session.utilisateurId);
}

// À appeler dans chaque page / action de l'espace école.
export async function exigerConnexion(): Promise<Utilisateur> {
  const utilisateur = await utilisateurConnecte();
  if (!utilisateur) redirect("/connexion");
  return utilisateur;
}

export async function exigerAdmin(): Promise<Utilisateur> {
  const utilisateur = await exigerConnexion();
  if (utilisateur.role !== "admin") redirect("/gestion");
  return utilisateur;
}
