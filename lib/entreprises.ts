// Modèle « Entreprise » (table ENTREPRISE) et données en dur.
// Les données seront remplacées par l'API (voir lib/api/entreprises.ts).

export type Entreprise = {
  id: number; // PK, auto-incrémenté
  nom: string; // obligatoire
  secteur: string | null;
  ville: string | null;
  siteWeb: string | null;
  email: string | null;
  tel: string | null;
};

// Ce qu'on envoie à l'API pour créer ou modifier une fiche (sans l'id).
export type EntrepriseInput = Omit<Entreprise, "id">;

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

export const entreprisesDemo: Entreprise[] = [
  {
    id: 1,
    nom: "TechNord",
    secteur: "Informatique / ESN",
    ville: "Lille",
    siteWeb: "https://technord.fr",
    email: "contact@technord.fr",
    tel: "03 20 12 34 56",
  },
  {
    id: 2,
    nom: "PixelForge",
    secteur: "Développement web",
    ville: "Roubaix",
    siteWeb: "https://pixelforge.io",
    email: "rh@pixelforge.io",
    tel: "03 20 45 67 89",
  },
  {
    id: 3,
    nom: "GreenData",
    secteur: "Data / IA",
    ville: "Villeneuve-d'Ascq",
    siteWeb: "https://greendata.fr",
    email: "stages@greendata.fr",
    tel: null,
  },
  {
    id: 4,
    nom: "NordTech",
    secteur: "Réseaux et télécoms",
    ville: "Lille",
    siteWeb: null,
    email: "recrutement@nordtech.fr",
    tel: "06 12 34 56 78",
  },
  {
    id: 5,
    nom: "Studio Pixel",
    secteur: "Design / UX",
    ville: "Tourcoing",
    siteWeb: "https://studiopixel.fr",
    email: null,
    tel: "03 20 98 76 54",
  },
  {
    id: 6,
    nom: "L'Étoile du Nord",
    secteur: null,
    ville: "Lille",
    siteWeb: null,
    email: "contact@etoiledunord.fr",
    tel: null,
  },
];
