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
import { espaceDuRole, estPersonnelEcole, type Role } from "@/lib/roles";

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

export async function exigerConnexion(): Promise<Utilisateur> {
  const utilisateur = await utilisateurConnecte();
  if (!utilisateur) redirect("/connexion");
  return utilisateur;
}

// Un compte qui n'a pas le bon rôle est renvoyé vers son propre espace.
export async function exigerRole(...autorises: Role[]): Promise<Utilisateur> {
  const utilisateur = await exigerConnexion();
  if (!autorises.includes(utilisateur.role)) redirect(espaceDuRole(utilisateur.role));
  return utilisateur;
}

// Espace école (/gestion) : comptes école et admin.
export async function exigerPersonnelEcole(): Promise<Utilisateur> {
  const utilisateur = await exigerConnexion();
  if (!estPersonnelEcole(utilisateur.role)) redirect(espaceDuRole(utilisateur.role));
  return utilisateur;
}

export async function exigerAdmin(): Promise<Utilisateur> {
  const utilisateur = await exigerConnexion();
  if (utilisateur.role !== "admin") redirect(espaceDuRole(utilisateur.role));
  return utilisateur;
}
