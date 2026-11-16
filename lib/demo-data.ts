// Données fictives pour la démo de la page d'accueil.
// Elles seront remplacées par l'API (Prisma + SQLite).

export type Contrat = "Stage" | "Alternance";
export type Statut = "ouverte" | "clôturée";

export type OffreDemo = {
  id: number;
  titre: string;
  entreprise: string;
  contrat: Contrat;
  ville: string;
  duree: string;
  debut: string;
  statut: Statut;
  publiee: string;
};

export const offresDemo: OffreDemo[] = [
  {
    id: 1,
    titre: "Développeur·se web full-stack",
    entreprise: "TechNord",
    contrat: "Stage",
    ville: "Lille",
    duree: "6 mois",
    debut: "Janv. 2027",
    statut: "ouverte",
    publiee: "il y a 2 j",
  },
  {
    id: 2,
    titre: "Développeur·se frontend React",
    entreprise: "PixelForge",
    contrat: "Alternance",
    ville: "Roubaix",
    duree: "12 mois",
    debut: "Sept. 2027",
    statut: "ouverte",
    publiee: "il y a 4 j",
  },
  {
    id: 3,
    titre: "Data analyst junior",
    entreprise: "GreenData",
    contrat: "Stage",
    ville: "Villeneuve-d'Ascq",
    duree: "4 mois",
    debut: "Avr. 2027",
    statut: "ouverte",
    publiee: "il y a 1 sem.",
  },
  {
    id: 4,
    titre: "Administrateur·rice systèmes et réseaux",
    entreprise: "NordTech",
    contrat: "Alternance",
    ville: "Lille",
    duree: "24 mois",
    debut: "Sept. 2027",
    statut: "ouverte",
    publiee: "il y a 1 sem.",
  },
  {
    id: 5,
    titre: "Designer UX/UI",
    entreprise: "Studio Pixel",
    contrat: "Stage",
    ville: "Tourcoing",
    duree: "6 mois",
    debut: "Févr. 2027",
    statut: "clôturée",
    publiee: "il y a 3 sem.",
  },
  {
    id: 6,
    titre: "Développeur·se mobile",
    entreprise: "L'Étoile du Nord",
    contrat: "Alternance",
    ville: "Lille",
    duree: "12 mois",
    debut: "Sept. 2027",
    statut: "clôturée",
    publiee: "il y a 1 mois",
  },
];
