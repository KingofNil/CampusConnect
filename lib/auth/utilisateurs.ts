import "server-only";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import type { Utilisateur as UtilisateurBase } from "@/lib/generated/prisma/client";
import { roles, type Role } from "@/lib/roles";

// Comptes : table « utilisateurs » (voir prisma/schema.prisma). Tous gérés par l'admin.
// Le hash du mot de passe (colonne mdp) ne sort jamais de ce fichier.

export { roles, type Role };

export type Utilisateur = {
  id: number;
  prenom: string | null;
  nom: string;
  email: string;
  role: Role;
  createdAt: Date;
  entrepriseId: number | null; // compte entreprise : fiche rattachée
};

const COUT_BCRYPT = 10;

const sansMotDePasse = (u: UtilisateurBase): Utilisateur => ({
  id: u.id,
  prenom: u.prenom,
  nom: u.nom,
  email: u.email,
  role: u.role as Role,
  createdAt: u.createdAt,
  entrepriseId: u.entrepriseId,
});

const normaliserEmail = (email: string) => email.trim().toLowerCase();

export const nomComplet = (u: Pick<Utilisateur, "prenom" | "nom">) =>
  [u.prenom, u.nom].filter(Boolean).join(" ");

// Hash factice : on compare quand même quand le mail est inconnu, pour que le
// temps de réponse ne révèle pas si un compte existe.
const HASH_FACTICE = "$2b$10$YOVeDSCDJydIYcpChj.VS.9U/yOJPBotud.wjrM6CxDm297UqlELe";

// Erreur métier ; « champ » indique le champ du formulaire concerné, s'il y en a un.
export class ErreurCompte extends Error {
  constructor(
    message: string,
    public champ?: "email" | "role" | "entrepriseId",
  ) {
    super(message);
  }
}

export function hasherMotDePasse(motDePasse: string): Promise<string> {
  return bcrypt.hash(motDePasse, COUT_BCRYPT);
}

// Renvoie l'utilisateur si le mail et le mot de passe correspondent, sinon null.
export async function verifierIdentifiants(
  email: string,
  motDePasse: string,
): Promise<Utilisateur | null> {
  const compte = await prisma.utilisateur.findUnique({
    where: { email: normaliserEmail(email) },
  });
  const ok = await bcrypt.compare(motDePasse, compte?.mdp ?? HASH_FACTICE);
  return compte && ok ? sansMotDePasse(compte) : null;
}

export async function trouverUtilisateur(id: number): Promise<Utilisateur | null> {
  const compte = await prisma.utilisateur.findUnique({ where: { id } });
  return compte ? sansMotDePasse(compte) : null;
}

export async function trouverUtilisateurParEmail(email: string): Promise<Utilisateur | null> {
  const compte = await prisma.utilisateur.findUnique({ where: { email: normaliserEmail(email) } });
  return compte ? sansMotDePasse(compte) : null;
}

export async function listerUtilisateurs(): Promise<Utilisateur[]> {
  const comptes = await prisma.utilisateur.findMany({ orderBy: { createdAt: "asc" } });
  return comptes.map(sansMotDePasse);
}

// Un compte entreprise doit être rattaché à une fiche existante ; les autres à aucune.
async function entrepriseDuCompte(role: Role, entrepriseId: number | null): Promise<number | null> {
  if (role !== "entreprise") return null;
  if (!entrepriseId)
    throw new ErreurCompte("Choisis l'entreprise que ce compte représente.", "entrepriseId");
  if (!(await prisma.entreprise.count({ where: { id: entrepriseId } })))
    throw new ErreurCompte("Cette entreprise n'existe pas.", "entrepriseId");
  return entrepriseId;
}

async function verifierEmailLibre(email: string, saufId?: number) {
  const existant = await prisma.utilisateur.findUnique({ where: { email } });
  if (existant && existant.id !== saufId)
    throw new ErreurCompte("Un compte existe déjà avec ce mail.", "email");
}

type DonneesCompte = {
  email: string;
  prenom: string | null;
  nom: string;
  role: Role;
  entrepriseId: number | null;
};

export async function creerUtilisateur(
  data: DonneesCompte & { motDePasse: string },
): Promise<Utilisateur> {
  const email = normaliserEmail(data.email);
  await verifierEmailLibre(email);
  const compte = await prisma.utilisateur.create({
    data: {
      email,
      mdp: await hasherMotDePasse(data.motDePasse),
      prenom: data.prenom?.trim() || null,
      nom: data.nom.trim(),
      role: data.role,
      entrepriseId: await entrepriseDuCompte(data.role, data.entrepriseId),
    },
  });
  return sansMotDePasse(compte);
}

// Modifie prénom, nom, mail et rôle. Le mot de passe n'est changé (et re-hashé) que s'il est fourni.
export async function modifierUtilisateur(
  id: number,
  data: DonneesCompte & { motDePasse?: string },
): Promise<Utilisateur> {
  const compte = await prisma.utilisateur.findUnique({ where: { id } });
  if (!compte) throw new ErreurCompte("Ce compte n'existe pas.");

  const email = normaliserEmail(data.email);
  await verifierEmailLibre(email, id);

  if (compte.role === "admin" && data.role !== "admin") {
    const nbAdmins = await prisma.utilisateur.count({ where: { role: "admin" } });
    if (nbAdmins === 1) throw new ErreurCompte("Il doit rester au moins un compte admin.", "role");
  }

  const modifie = await prisma.utilisateur.update({
    where: { id },
    data: {
      email,
      prenom: data.prenom?.trim() || null,
      nom: data.nom.trim(),
      role: data.role,
      entrepriseId: await entrepriseDuCompte(data.role, data.entrepriseId),
      ...(data.motDePasse ? { mdp: await hasherMotDePasse(data.motDePasse) } : {}),
    },
  });
  return sansMotDePasse(modifie);
}

// Les offres créées par ce compte sont conservées (id_auteur passe à NULL).
export async function supprimerUtilisateur(id: number): Promise<void> {
  const compte = await prisma.utilisateur.findUnique({ where: { id } });
  if (!compte) throw new ErreurCompte("Ce compte n'existe pas.");
  if (compte.role === "admin") {
    const nbAdmins = await prisma.utilisateur.count({ where: { role: "admin" } });
    if (nbAdmins === 1) throw new ErreurCompte("Impossible de supprimer le dernier compte admin.");
  }
  await prisma.utilisateur.delete({ where: { id } });
}
