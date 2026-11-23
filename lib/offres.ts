// Modèle « Offre » (table offre) tel que le reçoit le navigateur.
// Données : base SQLite via app/api/offres ; données de démo dans prisma/seed.ts.

import type { StatutValidation } from "@/lib/entreprises";

export type { StatutValidation };

export type TypeOffre = "Stage" | "Alternance";
export type StatutOffre = "ouverte" | "clôturée";

export type Offre = {
  id: number; // PK, auto-incrémenté
  titre: string; // obligatoire
  type: TypeOffre; // obligatoire
  statut: StatutOffre;
  description: string | null;
  // DateTime côté base, null = pas de date limite. La date est incluse.
  // Le front envoie « AAAA-MM-JJ » et accepte un ISO complet en retour.
  dateLimite: string | null;
  entrepriseId: number; // FK → ENTREPRISE.id, obligatoire
  auteurId: number | null; // FK → UTILISATEUR.id, facultatif
  // Validation par l'école des offres proposées par une entreprise.
  validation: StatutValidation;
  motifRefus: string | null;
  createdAt: string;
  // Dernière demande de modification (offre publiée modifiée par l'entreprise).
  // Toujours null pour un étudiant.
  demande: DemandeOffre | null;
};

// Nouvelle version d'une offre publiée, proposée par l'entreprise.
export type DemandeOffre = {
  id: number;
  etat: StatutValidation; // état de la demande
  motifRefus: string | null;
  createdAt: string;
  titre: string;
  type: TypeOffre;
  statut: StatutOffre;
  description: string | null;
  dateLimite: string | null;
};

// Demande listée dans la page Validations, avec la version publiée pour comparer.
export type DemandeOffreAValider = DemandeOffre & {
  offreId: number;
  auteur: string | null;
  actuelle: Offre;
};

export const libellesValidation: Record<StatutValidation, string> = {
  en_attente: "En attente de validation",
  validee: "Validée",
  refusee: "Refusée",
};

// Ce qu'on envoie à l'API pour créer ou modifier une offre.
// Ni l'id, ni l'auteur : le serveur déduit l'auteur de la session.
export type OffreInput = Omit<
  Offre,
  "id" | "auteurId" | "validation" | "motifRefus" | "createdAt" | "demande"
>;

export const typesOffre: TypeOffre[] = ["Stage", "Alternance"];

// ---------- Dates et statut ----------

// Date du jour au format AAAA-MM-JJ (heure locale).
export function aujourdhui(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const jj = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${jj}`;
}

// « 2027-01-15 » ou « 2027-01-15T00:00:00.000Z » → « 2027-01-15 » ; null si pas de limite.
export function jourLimite(offre: Pick<Offre, "dateLimite">): string | null {
  return offre.dateLimite ? offre.dateLimite.slice(0, 10) : null;
}

// La date limite est incluse : l'offre expire le lendemain.
export function estExpiree(offre: Pick<Offre, "dateLimite">): boolean {
  const jour = jourLimite(offre);
  return jour !== null && jour < aujourdhui();
}

// Statut réel : une offre dont la date limite est passée est toujours clôturée.
export function statutEffectif(offre: Pick<Offre, "statut" | "dateLimite">): StatutOffre {
  return estExpiree(offre) ? "clôturée" : offre.statut;
}

function versDate(jour: string): Date {
  const [a, m, j] = jour.split("-").map(Number);
  return new Date(a, m - 1, j);
}

// Nombre de jours avant la date limite (0 = dernier jour). null si pas de date limite.
export function joursRestants(offre: Pick<Offre, "dateLimite">): number | null {
  const jour = jourLimite(offre);
  if (jour === null) return null;
  const ms = versDate(jour).getTime() - versDate(aujourdhui()).getTime();
  return Math.round(ms / 86_400_000);
}

export function formaterDate(dateIso: string): string {
  return versDate(dateIso.slice(0, 10)).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
