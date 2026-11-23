// Modèle « Offre » (table OFFRE) et données en dur.
// Les données seront remplacées par l'API (voir lib/api/offres.ts).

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
};

// Ce qu'on envoie à l'API pour créer ou modifier une offre (sans l'id).
export type OffreInput = Omit<Offre, "id">;

export const typesOffre: TypeOffre[] = ["Stage", "Alternance"];

export const offresGestionDemo: Offre[] = [
  {
    id: 1,
    titre: "Développeur·se web full-stack",
    type: "Stage",
    statut: "ouverte",
    dateLimite: "2027-01-15",
    description:
      "Participation au développement d'une application interne en Next.js et Node.js, au sein d'une équipe de 5 personnes.",
    entrepriseId: 1,
    auteurId: 1,
  },
  {
    id: 2,
    titre: "Développeur·se frontend React",
    type: "Alternance",
    statut: "ouverte",
    dateLimite: null,
    description:
      "Intégration des maquettes et création de composants React pour les sites de nos clients.",
    entrepriseId: 2,
    auteurId: 1,
  },
  {
    id: 3,
    titre: "Data analyst junior",
    type: "Stage",
    statut: "ouverte",
    dateLimite: "2026-11-26",
    description:
      "Analyse des données de consommation énergétique et création de tableaux de bord.",
    entrepriseId: 3,
    auteurId: 1,
  },
  {
    id: 4,
    titre: "Administrateur·rice systèmes et réseaux",
    type: "Alternance",
    statut: "ouverte",
    // Date passée : l'offre est clôturée automatiquement.
    dateLimite: "2026-10-31",
    description:
      "Maintenance du parc informatique, supervision du réseau et support aux utilisateurs.",
    entrepriseId: 4,
    auteurId: 1,
  },
  {
    id: 5,
    titre: "Designer UX/UI",
    type: "Stage",
    statut: "clôturée",
    dateLimite: null,
    description: "Conception d'interfaces et tests utilisateurs pour une application mobile.",
    entrepriseId: 5,
    auteurId: 1,
  },
  {
    id: 6,
    titre: "Développeur·se back-end PHP",
    type: "Stage",
    statut: "ouverte",
    dateLimite: "2027-03-01",
    description: "Évolution d'une API Symfony et écriture de tests automatisés.",
    entrepriseId: 1,
    auteurId: 1,
  },
];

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
