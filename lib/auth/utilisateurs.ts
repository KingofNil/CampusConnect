import "server-only";
import bcrypt from "bcryptjs";

// Comptes de l'espace école (table UTILISATEUR), gardés en mémoire côté serveur.
// À remplacer par Prisma quand la base existera : seules les fonctions de ce
// fichier changent, le reste de l'application ne lit jamais la liste directement.
// Attention : la mémoire est remise à zéro à chaque redémarrage du serveur.

export type Role = "gestionnaire" | "admin";
export const roles: Role[] = ["gestionnaire", "admin"];

type UtilisateurStocke = {
  id: number; // PK, auto-incrémenté
  email: string; // obligatoire, unique
  motDePasse: string; // hash bcrypt, jamais en clair
  nom: string; // obligatoire
  role: Role;
  createdAt: Date;
};

// Ce qui sort de ce fichier : jamais le hash du mot de passe.
export type Utilisateur = Omit<UtilisateurStocke, "motDePasse">;

// Comptes de démo (mots de passe dans le README) :
//   admin@campusconnect.fr        / Admin2026!
//   gestionnaire@campusconnect.fr / Gestion2026!
let comptes: UtilisateurStocke[] = [
  {
    id: 1,
    email: "admin@campusconnect.fr",
    motDePasse: "$2b$10$rUeDfB0cbwb.tnbQ.8ks4.tnd6d1.84RZtfG93Cym3EkFlFGhVe/W",
    nom: "Admin CampusConnect",
    role: "admin",
    createdAt: new Date("2026-11-01T09:00:00Z"),
  },
  {
    id: 2,
    email: "gestionnaire@campusconnect.fr",
    motDePasse: "$2b$10$LStdKgp1anrTFrXbm6G6B.wUP8ouJiK4reSyz3xC8djog9HijpQ1i",
    nom: "Service relations entreprises",
    role: "gestionnaire",
    createdAt: new Date("2026-11-02T09:00:00Z"),
  },
];

const sansMotDePasse = (c: UtilisateurStocke): Utilisateur => ({
  id: c.id,
  email: c.email,
  nom: c.nom,
  role: c.role,
  createdAt: c.createdAt,
});
const normaliserEmail = (email: string) => email.trim().toLowerCase();

// Hash factice : on compare quand même quand le mail est inconnu, pour que le
// temps de réponse ne révèle pas si un compte existe.
const HASH_FACTICE = "$2b$10$YOVeDSCDJydIYcpChj.VS.9U/yOJPBotud.wjrM6CxDm297UqlELe";

// Renvoie l'utilisateur si le mail et le mot de passe correspondent, sinon null.
export async function verifierIdentifiants(
  email: string,
  motDePasse: string,
): Promise<Utilisateur | null> {
  const compte = comptes.find((c) => c.email === normaliserEmail(email));
  const ok = await bcrypt.compare(motDePasse, compte?.motDePasse ?? HASH_FACTICE);
  return compte && ok ? sansMotDePasse(compte) : null;
}

export async function trouverUtilisateur(id: number): Promise<Utilisateur | null> {
  const compte = comptes.find((c) => c.id === id);
  return compte ? sansMotDePasse(compte) : null;
}

export async function listerUtilisateurs(): Promise<Utilisateur[]> {
  return comptes.map(sansMotDePasse);
}

// Erreur métier ; « champ » indique le champ du formulaire concerné, s'il y en a un.
export class ErreurCompte extends Error {
  constructor(
    message: string,
    public champ?: "email" | "role",
  ) {
    super(message);
  }
}

export async function creerUtilisateur(data: {
  email: string;
  motDePasse: string;
  nom: string;
  role: Role;
}): Promise<Utilisateur> {
  const email = normaliserEmail(data.email);
  if (comptes.some((c) => c.email === email))
    throw new ErreurCompte("Un compte existe déjà avec ce mail.", "email");
  const compte: UtilisateurStocke = {
    id: Math.max(0, ...comptes.map((c) => c.id)) + 1,
    email,
    motDePasse: await bcrypt.hash(data.motDePasse, 10),
    nom: data.nom.trim(),
    role: data.role,
    createdAt: new Date(),
  };
  comptes = [...comptes, compte];
  return sansMotDePasse(compte);
}

// Modifie nom, mail et rôle. Le mot de passe n'est changé (et re-hashé) que s'il est fourni.
export async function modifierUtilisateur(
  id: number,
  data: { email: string; nom: string; role: Role; motDePasse?: string },
): Promise<Utilisateur> {
  const compte = comptes.find((c) => c.id === id);
  if (!compte) throw new ErreurCompte("Ce compte n'existe pas.");

  const email = normaliserEmail(data.email);
  if (comptes.some((c) => c.email === email && c.id !== id))
    throw new ErreurCompte("Un compte existe déjà avec ce mail.", "email");

  const nbAdmins = comptes.filter((c) => c.role === "admin").length;
  if (compte.role === "admin" && data.role !== "admin" && nbAdmins === 1)
    throw new ErreurCompte("Il doit rester au moins un compte admin.", "role");

  const modifie: UtilisateurStocke = {
    ...compte,
    email,
    nom: data.nom.trim(),
    role: data.role,
    motDePasse: data.motDePasse
      ? await bcrypt.hash(data.motDePasse, 10)
      : compte.motDePasse,
  };
  comptes = comptes.map((c) => (c.id === id ? modifie : c));
  return sansMotDePasse(modifie);
}

export async function supprimerUtilisateur(id: number): Promise<void> {
  const compte = comptes.find((c) => c.id === id);
  if (!compte) throw new ErreurCompte("Ce compte n'existe pas.");
  if (compte.role === "admin" && comptes.filter((c) => c.role === "admin").length === 1)
    throw new ErreurCompte("Impossible de supprimer le dernier compte admin.");
  comptes = comptes.filter((c) => c.id !== id);
}
