// Modèle « Entreprise » (table entreprise) tel que le reçoit le navigateur.
// Données : base SQLite via app/api/entreprises ; données de démo dans prisma/seed.ts.

export type Entreprise = {
  id: number; // PK, auto-incrémenté
  nom: string; // obligatoire
  secteur: string | null;
  ville: string | null;
  siteWeb: string | null;
  email: string | null;
  tel: string | null;
  // URL de l'image (servie par /api/entreprises/:id/logo), null si pas de logo.
  logoUrl: string | null;
};

// Ce qu'on envoie à l'API pour créer ou modifier une fiche (le logo s'envoie à part).
export type EntrepriseInput = Omit<Entreprise, "id" | "logoUrl">;

export const CHAMPS_ENTREPRISE = ["nom", "secteur", "ville", "siteWeb", "email", "tel"] as const;

export const libellesChampEntreprise: Record<(typeof CHAMPS_ENTREPRISE)[number], string> = {
  nom: "Nom",
  secteur: "Secteur",
  ville: "Ville",
  siteWeb: "Site web",
  email: "Mail",
  tel: "Téléphone",
};

// Logo : formats d'image matricielle uniquement (pas de SVG, qui peut contenir du script).
export const LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"];
export const LOGO_TAILLE_MAX = 500 * 1024; // 500 Ko

export type StatutValidation = "en_attente" | "validee" | "refusee";

// Modification de fiche proposée par une entreprise (table modification_entreprise).
export type ModificationEntreprise = EntrepriseInput & {
  id: number;
  entrepriseId: number;
  logoUrl: string | null; // nouveau logo proposé, s'il y en a un
  statut: StatutValidation;
  motifRefus: string | null;
  createdAt: string;
  traiteeLe: string | null;
  auteur: string | null; // nom de la personne qui a proposé
};

export const secteursSuggeres = [
  "Informatique / ESN",
  "Développement web",
  "Data / IA",
  "Cybersécurité",
  "Réseaux et télécoms",
  "Design / UX",
  "Industrie",
  "Commerce / Distribution",
  "Banque / Assurance",
];
