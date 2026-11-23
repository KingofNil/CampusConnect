// Modèle « Entreprise » et données en dur.
// Les données seront remplacées par l'API (voir lib/api/entreprises.ts).

export type Entreprise = {
  id: number;
  nom: string;
  secteur: string;
  ville: string;
  site_web: string | null;
  mail: string;
  telephone: string;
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
    site_web: "https://technord.fr",
    mail: "contact@technord.fr",
    telephone: "03 20 12 34 56",
  },
  {
    id: 2,
    nom: "PixelForge",
    secteur: "Développement web",
    ville: "Roubaix",
    site_web: "https://pixelforge.io",
    mail: "rh@pixelforge.io",
    telephone: "03 20 45 67 89",
  },
  {
    id: 3,
    nom: "GreenData",
    secteur: "Data / IA",
    ville: "Villeneuve-d'Ascq",
    site_web: "https://greendata.fr",
    mail: "stages@greendata.fr",
    telephone: "03 28 76 54 32",
  },
  {
    id: 4,
    nom: "NordTech",
    secteur: "Réseaux et télécoms",
    ville: "Lille",
    site_web: null,
    mail: "recrutement@nordtech.fr",
    telephone: "06 12 34 56 78",
  },
  {
    id: 5,
    nom: "Studio Pixel",
    secteur: "Design / UX",
    ville: "Tourcoing",
    site_web: "https://studiopixel.fr",
    mail: "hello@studiopixel.fr",
    telephone: "03 20 98 76 54",
  },
  {
    id: 6,
    nom: "L'Étoile du Nord",
    secteur: "Commerce / Distribution",
    ville: "Lille",
    site_web: null,
    mail: "contact@etoiledunord.fr",
    telephone: "03 20 11 22 33",
  },
];
