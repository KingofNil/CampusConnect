// Modèle « Offre » et données en dur.
// Les données seront remplacées par l'API (voir lib/api/offres.ts).

export type TypeOffre = "Stage" | "Alternance";
export type StatutOffre = "ouverte" | "clôturée";

export type Offre = {
  id: number;
  titre: string;
  type: TypeOffre;
  statut: StatutOffre;
  // Date limite incluse, au format AAAA-MM-JJ. 0 = pas de date limite.
  date_limite: string | 0;
  description: string;
  entreprise_id: number;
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
    date_limite: "2027-01-15",
    description:
      "Participation au développement d'une application interne en Next.js et Node.js, au sein d'une équipe de 5 personnes.",
    entreprise_id: 1,
  },
  {
    id: 2,
    titre: "Développeur·se frontend React",
    type: "Alternance",
    statut: "ouverte",
    date_limite: 0,
    description:
      "Intégration des maquettes et création de composants React pour les sites de nos clients.",
    entreprise_id: 2,
  },
  {
    id: 3,
    titre: "Data analyst junior",
    type: "Stage",
    statut: "ouverte",
    date_limite: "2026-11-26",
    description:
      "Analyse des données de consommation énergétique et création de tableaux de bord.",
    entreprise_id: 3,
  },
  {
    id: 4,
    titre: "Administrateur·rice systèmes et réseaux",
    type: "Alternance",
    statut: "ouverte",
    // Date passée : l'offre est clôturée automatiquement.
    date_limite: "2026-10-31",
    description:
      "Maintenance du parc informatique, supervision du réseau et support aux utilisateurs.",
    entreprise_id: 4,
  },
  {
    id: 5,
    titre: "Designer UX/UI",
    type: "Stage",
    statut: "clôturée",
    date_limite: 0,
    description: "Conception d'interfaces et tests utilisateurs pour une application mobile.",
    entreprise_id: 5,
  },
  {
    id: 6,
    titre: "Développeur·se back-end PHP",
    type: "Stage",
    statut: "ouverte",
    date_limite: "2027-03-01",
    description: "Évolution d'une API Symfony et écriture de tests automatisés.",
    entreprise_id: 1,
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

// La date limite est incluse : l'offre expire le lendemain.
export function estExpiree(offre: Pick<Offre, "date_limite">): boolean {
  return offre.date_limite !== 0 && offre.date_limite < aujourdhui();
}

// Statut réel : une offre dont la date limite est passée est toujours clôturée.
export function statutEffectif(offre: Pick<Offre, "statut" | "date_limite">): StatutOffre {
  return estExpiree(offre) ? "clôturée" : offre.statut;
}

function versDate(iso: string): Date {
  const [a, m, j] = iso.split("-").map(Number);
  return new Date(a, m - 1, j);
}

// Nombre de jours avant la date limite (0 = dernier jour). null si pas de date limite.
export function joursRestants(offre: Pick<Offre, "date_limite">): number | null {
  if (offre.date_limite === 0) return null;
  const ms = versDate(offre.date_limite).getTime() - versDate(aujourdhui()).getTime();
  return Math.round(ms / 86_400_000);
}

export function formaterDate(iso: string): string {
  return versDate(iso).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
