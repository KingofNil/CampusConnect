import "server-only";
import type { Utilisateur } from "@/lib/auth/utilisateurs";
import { prisma } from "@/lib/db";
import type {
  ModificationOffre as ModifBase,
  Offre as OffreBase,
  Prisma,
} from "@/lib/generated/prisma/client";
import {
  aujourdhui,
  type DemandeOffre,
  type DemandeOffreAValider,
  type Offre,
  type OffreInput,
  type StatutOffre,
  type StatutValidation,
  type TypeOffre,
} from "@/lib/offres";
import { estPersonnelEcole } from "@/lib/roles";
import { ErreurApi, texteOuNull } from "@/lib/serveur/api";
import { validerOffre as validerChampsOffre } from "@/lib/validation";

// Qui voit / fait quoi :
//   école, admin  : toutes les offres ; créent et modifient des offres directement validées ;
//                   valident ou refusent ce que proposent les entreprises.
//   entreprise    : uniquement les offres de sa fiche.
//                   - une offre créée attend la validation de l'école (« nouvelle offre ») ;
//                   - modifier une offre DÉJÀ PUBLIÉE crée une demande de modification :
//                     la version actuelle reste en ligne jusqu'à la validation ;
//                   - une offre pas encore validée (ou refusée) est modifiée directement
//                     et repart en validation.
//   étudiant      : uniquement les offres validées (sans les demandes en cours).

// ---------- Dates ----------
// La date limite est stockée à minuit UTC du jour choisi ; elle est incluse.

const versDateBase = (jour: string) => new Date(`${jour.slice(0, 10)}T00:00:00.000Z`);
const debutDuJour = () => versDateBase(aujourdhui());
const estPassee = (date: Date | null) => date !== null && date < debutDuJour();

// Dernière demande de modification de chaque offre (pour l'école et l'entreprise).
const avecDerniereDemande = {
  modifications: { orderBy: { createdAt: "desc" }, take: 1 },
} as const satisfies Prisma.OffreInclude;

function versDemande(m: ModifBase): DemandeOffre {
  return {
    id: m.id,
    etat: m.statut as StatutValidation,
    motifRefus: m.motifRefus,
    createdAt: m.createdAt.toISOString(),
    titre: m.titre,
    type: m.type as TypeOffre,
    statut: m.statutOffre as StatutOffre,
    description: m.description,
    dateLimite: m.dateLimite ? m.dateLimite.toISOString() : null,
  };
}

function versOffre(o: OffreBase & { modifications?: ModifBase[] }, u?: Utilisateur): Offre {
  const derniere = o.modifications?.[0];
  return {
    id: o.id,
    titre: o.titre,
    type: o.type as TypeOffre,
    statut: o.statut as StatutOffre,
    description: o.description,
    dateLimite: o.dateLimite ? o.dateLimite.toISOString() : null,
    entrepriseId: o.entrepriseId,
    auteurId: o.auteurId,
    validation: o.validation as StatutValidation,
    motifRefus: o.motifRefus,
    createdAt: o.createdAt.toISOString(),
    // Les étudiants ne voient pas les demandes en cours.
    demande: derniere && u?.role !== "etudiant" ? versDemande(derniere) : null,
  };
}

// Règle métier : une offre dont la date limite est passée est clôturée (appliquée avant chaque lecture).
async function cloturerExpirees() {
  await prisma.offre.updateMany({
    where: { statut: "ouverte", dateLimite: { lt: debutDuJour() } },
    data: { statut: "clôturée" },
  });
}

// Filtre de visibilité selon le rôle.
function visibles(u: Utilisateur): Prisma.OffreWhereInput {
  if (estPersonnelEcole(u.role)) return {};
  if (u.role === "entreprise") return { entrepriseId: u.entrepriseId ?? -1 };
  return { validation: "validee" };
}

// Offre que l'utilisateur a le droit de modifier (404 sinon : on ne révèle pas son existence).
async function offreModifiable(u: Utilisateur, id: number): Promise<OffreBase> {
  if (!estPersonnelEcole(u.role) && u.role !== "entreprise")
    throw new ErreurApi(403, "Ton compte n'a pas accès à cette action.");
  const offre = await prisma.offre.findFirst({ where: { id, ...visibles(u) } });
  if (!offre) throw new ErreurApi(404, "Cette offre n'existe pas.");
  return offre;
}

// ---------- Lecture du corps de requête ----------

export function lireOffre(corps: Record<string, unknown>): OffreInput {
  const data: OffreInput = {
    titre: typeof corps.titre === "string" ? corps.titre.trim() : "",
    type: corps.type as TypeOffre,
    statut: (corps.statut ?? "ouverte") as StatutOffre,
    description: texteOuNull(corps.description),
    dateLimite: texteOuNull(corps.dateLimite),
    entrepriseId: Number(corps.entrepriseId),
  };
  const erreurs = validerChampsOffre(data);
  if (Object.keys(erreurs).length)
    throw new ErreurApi(400, "Certains champs sont invalides.", erreurs);
  return data;
}

async function verifierEntreprise(entrepriseId: number) {
  if (!(await prisma.entreprise.count({ where: { id: entrepriseId } })))
    throw new ErreurApi(400, "Cette entreprise n'existe pas.", {
      entrepriseId: "Cette entreprise n'existe pas.",
    });
}

function versColonnes(data: OffreInput) {
  const dateLimite = data.dateLimite ? versDateBase(data.dateLimite) : null;
  return {
    titre: data.titre,
    type: data.type,
    // Enregistrer une offre déjà expirée la clôture directement.
    statut: estPassee(dateLimite) ? "clôturée" : data.statut,
    description: data.description,
    dateLimite,
    entrepriseId: data.entrepriseId,
  };
}

async function relire(u: Utilisateur, id: number): Promise<Offre> {
  const offre = await prisma.offre.findUnique({ where: { id }, include: avecDerniereDemande });
  if (!offre) throw new ErreurApi(404, "Cette offre n'existe pas.");
  return versOffre(offre, u);
}

// ---------- Fonctions exportées ----------

export async function listerOffres(
  u: Utilisateur,
  filtre: { entrepriseId?: number; statut?: StatutOffre; validation?: StatutValidation },
): Promise<Offre[]> {
  await cloturerExpirees();
  const offres = await prisma.offre.findMany({
    where: {
      AND: [
        visibles(u),
        { entrepriseId: filtre.entrepriseId, statut: filtre.statut, validation: filtre.validation },
      ],
    },
    include: avecDerniereDemande,
    orderBy: { id: "desc" },
  });
  return offres.map((o) => versOffre(o, u));
}

export async function recupererOffre(u: Utilisateur, id: number): Promise<Offre> {
  await cloturerExpirees();
  const offre = await prisma.offre.findFirst({
    where: { id, ...visibles(u) },
    include: avecDerniereDemande,
  });
  if (!offre) throw new ErreurApi(404, "Cette offre n'existe pas.");
  return versOffre(offre, u);
}

// L'auteur est l'utilisateur connecté. Une entreprise ne publie que pour sa fiche,
// et son offre attend la validation de l'école.
export async function creerOffre(u: Utilisateur, data: OffreInput): Promise<Offre> {
  if (u.role === "entreprise") {
    data = { ...data, entrepriseId: u.entrepriseId ?? -1 };
  } else if (!estPersonnelEcole(u.role)) {
    throw new ErreurApi(403, "Ton compte n'a pas accès à cette action.");
  }
  await verifierEntreprise(data.entrepriseId);
  const validation = u.role === "entreprise" ? "en_attente" : "validee";
  const cree = await prisma.offre.create({
    data: { ...versColonnes(data), auteurId: u.id, validation },
  });
  return relire(u, cree.id);
}

// L'auteur d'origine est conservé. Voir l'en-tête pour le cas des entreprises.
export async function modifierOffre(u: Utilisateur, id: number, data: OffreInput): Promise<Offre> {
  const offre = await offreModifiable(u, id);
  if (u.role === "entreprise") data = { ...data, entrepriseId: u.entrepriseId ?? -1 };
  await verifierEntreprise(data.entrepriseId);
  const colonnes = versColonnes(data);

  // Entreprise + offre publiée : demande de modification, l'offre actuelle reste en ligne.
  // Une nouvelle demande remplace la précédente si elle n'a pas encore été traitée.
  if (u.role === "entreprise" && offre.validation === "validee") {
    await prisma.$transaction([
      prisma.modificationOffre.deleteMany({ where: { offreId: id, statut: "en_attente" } }),
      prisma.modificationOffre.create({
        data: {
          offreId: id,
          auteurId: u.id,
          titre: colonnes.titre,
          type: colonnes.type,
          statutOffre: colonnes.statut,
          description: colonnes.description,
          dateLimite: colonnes.dateLimite,
        },
      }),
    ]);
    return relire(u, id);
  }

  // Entreprise + offre pas encore validée (ou refusée) : modifiée directement, repart en validation.
  const revalidation =
    u.role === "entreprise" ? { validation: "en_attente", motifRefus: null } : {};
  await prisma.offre.update({ where: { id }, data: { ...colonnes, ...revalidation } });
  return relire(u, id);
}

// Interrupteur ouverte / clôturée : pas besoin de revalidation.
export async function changerStatut(
  u: Utilisateur,
  id: number,
  statut: StatutOffre,
): Promise<Offre> {
  const offre = await offreModifiable(u, id);
  if (statut === "ouverte" && estPassee(offre.dateLimite))
    throw new ErreurApi(409, "La date limite est passée : modifie-la avant de rouvrir l'offre.");
  await prisma.offre.update({ where: { id }, data: { statut } });
  return relire(u, id);
}

export async function supprimerOffre(u: Utilisateur, id: number): Promise<void> {
  await offreModifiable(u, id);
  await prisma.offre.delete({ where: { id } }); // ses demandes partent en cascade
}

// École / admin : valide ou refuse une NOUVELLE offre proposée par une entreprise.
export async function validerOffre(
  u: Utilisateur,
  id: number,
  decision: "validee" | "refusee",
  motif: string | null,
): Promise<Offre> {
  const offre = await prisma.offre.findUnique({ where: { id } });
  if (!offre) throw new ErreurApi(404, "Cette offre n'existe pas.");
  if (decision === "refusee" && !motif)
    throw new ErreurApi(400, "Indique le motif du refus.", { motif: "Le motif est obligatoire." });
  await prisma.offre.update({
    where: { id },
    data: { validation: decision, motifRefus: decision === "refusee" ? motif : null },
  });
  return relire(u, id);
}

// ---------- Demandes de modification d'offres publiées ----------

// École : demandes en attente, avec la version actuellement publiée pour comparer.
export async function listerDemandesOffres(u: Utilisateur): Promise<DemandeOffreAValider[]> {
  const demandes = await prisma.modificationOffre.findMany({
    where: { statut: "en_attente" },
    orderBy: { createdAt: "asc" },
    include: { offre: true, auteur: { select: { prenom: true, nom: true } } },
  });
  return demandes.map((d) => ({
    ...versDemande(d),
    offreId: d.offreId,
    auteur: d.auteur ? [d.auteur.prenom, d.auteur.nom].filter(Boolean).join(" ") : null,
    actuelle: versOffre(d.offre, u),
  }));
}

// École : validée → la nouvelle version remplace l'actuelle (même transaction) ; refusée → rien ne change.
export async function traiterDemandeOffre(
  id: number,
  decision: "validee" | "refusee",
  motif: string | null,
): Promise<void> {
  if (decision === "refusee" && !motif)
    throw new ErreurApi(400, "Indique le motif du refus.", { motif: "Le motif est obligatoire." });
  await prisma.$transaction(async (tx) => {
    const d = await tx.modificationOffre.findUnique({ where: { id } });
    if (!d) throw new ErreurApi(404, "Cette demande n'existe pas.");
    if (d.statut !== "en_attente") throw new ErreurApi(409, "Cette demande a déjà été traitée.");
    if (decision === "validee")
      await tx.offre.update({
        where: { id: d.offreId },
        data: {
          titre: d.titre,
          type: d.type,
          statut: estPassee(d.dateLimite) ? "clôturée" : d.statutOffre,
          description: d.description,
          dateLimite: d.dateLimite,
        },
      });
    await tx.modificationOffre.update({
      where: { id },
      data: {
        statut: decision,
        motifRefus: decision === "refusee" ? motif : null,
        traiteeLe: new Date(),
      },
    });
  });
}
