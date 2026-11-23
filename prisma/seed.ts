// Données de démo : `npm run db:seed` (lancé aussi par le déploiement).
// Idempotent : rien n'est dupliqué, on peut le relancer sans risque.

import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../lib/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({
    url: process.env.DATABASE_URL ?? "file:./prisma/campusconnect.db",
  }),
});

// Date limite à J+n (minuit UTC, comme l'application) ; null = sans date limite.
function dansJours(n: number): Date {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + n);
  return d;
}

// Comptes de démo (mots de passe dans le README) : créés un par un s'ils manquent,
// donc aussi sur une base déjà remplie. À changer depuis /gestion/comptes en vrai usage.
async function compte(data: {
  prenom: string;
  nom: string;
  email: string;
  role: "etudiant" | "entreprise" | "ecole" | "admin";
  motDePasse: string;
  entrepriseNom?: string;
}) {
  if (await prisma.utilisateur.count({ where: { email: data.email } })) return;
  const entreprise = data.entrepriseNom
    ? await prisma.entreprise.findFirst({ where: { nom: data.entrepriseNom } })
    : null;
  if (data.entrepriseNom && !entreprise) return console.log(`compte ${data.email} : entreprise absente`);
  await prisma.utilisateur.create({
    data: {
      prenom: data.prenom,
      nom: data.nom,
      email: data.email,
      role: data.role,
      mdp: await bcrypt.hash(data.motDePasse, 10),
      entrepriseId: entreprise?.id ?? null,
    },
  });
  console.log(`compte ${data.role} créé : ${data.email}`);
}

async function comptes() {
  await compte({ prenom: "Admin", nom: "CampusConnect", email: "admin@campusconnect.fr", role: "admin", motDePasse: "Admin2026!" });
  await compte({ prenom: "Camille", nom: "Martin", email: "gestionnaire@campusconnect.fr", role: "ecole", motDePasse: "Gestion2026!" });
  await compte({ prenom: "Léa", nom: "Dubois", email: "etudiant@campusconnect.fr", role: "etudiant", motDePasse: "Etudiant2026!" });
}

// Compte entreprise (après les entreprises) + une offre proposée en attente de validation.
async function compteEntreprise() {
  await compte({ prenom: "Sophie", nom: "Leroy", email: "entreprise@campusconnect.fr", role: "entreprise", motDePasse: "Entreprise2026!", entrepriseNom: "TechNord" });
  const technord = await prisma.entreprise.findFirst({ where: { nom: "TechNord" } });
  const auteur = await prisma.utilisateur.findUnique({ where: { email: "entreprise@campusconnect.fr" } });
  if (!technord || !auteur) return;
  if (await prisma.offre.count({ where: { auteurId: auteur.id } })) return;
  await prisma.offre.create({
    data: {
      titre: "Développeur·se DevOps",
      type: "Alternance",
      statut: "ouverte",
      validation: "en_attente",
      dateLimite: dansJours(40),
      entrepriseId: technord.id,
      auteurId: auteur.id,
      description: "Automatisation des déploiements (CI/CD, Docker) et supervision des environnements.",
    },
  });
  console.log("offre en attente de validation créée (TechNord)");
}

async function entreprisesEtOffres() {
  if (await prisma.entreprise.count()) return console.log("entreprises : déjà remplies");
  const admin = await prisma.utilisateur.findUnique({ where: { email: "admin@campusconnect.fr" } });
  const auteurId = admin?.id ?? null;

  const e = async (data: {
    nom: string;
    secteur: string | null;
    ville: string | null;
    siteWeb: string | null;
    email: string | null;
    tel: string | null;
  }) => (await prisma.entreprise.create({ data })).id;

  const technord = await e({ nom: "TechNord", secteur: "Informatique / ESN", ville: "Lille", siteWeb: "https://technord.fr", email: "contact@technord.fr", tel: "03 20 12 34 56" });
  const pixelforge = await e({ nom: "PixelForge", secteur: "Développement web", ville: "Roubaix", siteWeb: "https://pixelforge.io", email: "rh@pixelforge.io", tel: "03 20 45 67 89" });
  const greendata = await e({ nom: "GreenData", secteur: "Data / IA", ville: "Villeneuve-d'Ascq", siteWeb: "https://greendata.fr", email: "stages@greendata.fr", tel: null });
  const nordtech = await e({ nom: "NordTech", secteur: "Réseaux et télécoms", ville: "Lille", siteWeb: null, email: "recrutement@nordtech.fr", tel: "06 12 34 56 78" });
  const studio = await e({ nom: "Studio Pixel", secteur: "Design / UX", ville: "Tourcoing", siteWeb: "https://studiopixel.fr", email: null, tel: "03 20 98 76 54" });
  await e({ nom: "L'Étoile du Nord", secteur: null, ville: "Lille", siteWeb: null, email: "contact@etoiledunord.fr", tel: null });

  await prisma.offre.createMany({
    data: [
      { titre: "Développeur·se web full-stack", type: "Stage", statut: "ouverte", dateLimite: dansJours(53), entrepriseId: technord, auteurId,
        description: "Participation au développement d'une application interne en Next.js et Node.js, au sein d'une équipe de 5 personnes." },
      { titre: "Développeur·se frontend React", type: "Alternance", statut: "ouverte", dateLimite: null, entrepriseId: pixelforge, auteurId,
        description: "Intégration des maquettes et création de composants React pour les sites de nos clients." },
      { titre: "Data analyst junior", type: "Stage", statut: "ouverte", dateLimite: dansJours(3), entrepriseId: greendata, auteurId,
        description: "Analyse des données de consommation énergétique et création de tableaux de bord." },
      // Date passée : clôturée automatiquement à la première lecture.
      { titre: "Administrateur·rice systèmes et réseaux", type: "Alternance", statut: "ouverte", dateLimite: dansJours(-23), entrepriseId: nordtech, auteurId,
        description: "Maintenance du parc informatique, supervision du réseau et support aux utilisateurs." },
      { titre: "Designer UX/UI", type: "Stage", statut: "clôturée", dateLimite: null, entrepriseId: studio, auteurId,
        description: "Conception d'interfaces et tests utilisateurs pour une application mobile." },
      { titre: "Développeur·se back-end PHP", type: "Stage", statut: "ouverte", dateLimite: dansJours(98), entrepriseId: technord, auteurId,
        description: "Évolution d'une API Symfony et écriture de tests automatisés." },
    ],
  });
  console.log("entreprises : 6 entreprises et 6 offres de démo créées");
}

comptes()
  .then(entreprisesEtOffres)
  .then(compteEntreprise)
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
