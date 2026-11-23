import "server-only";
import type { Utilisateur } from "@/lib/auth/utilisateurs";
import { prisma } from "@/lib/db";
import type { Prisma, Offre as OffreBase } from "@/lib/generated/prisma/client";
import {
  aujourdhui,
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
//   école, admin  : toutes les offres ; créent des offres directement validées ;
//                   valident ou refusent les offres proposées par les entreprises.
//   entreprise    : uniquement les offres de sa fiche ; chaque création ou modification
//                   repasse « en attente » jusqu'à la validation de l'école.
//   étudiant      : uniquement les offres validées.

// ---------- Dates ----------
// La date limite est stockée à minuit UTC du jour choisi ; elle est incluse.

const versDateBase = (jour: string) => new Date(`${jour.slice(0, 10)}T00:00:00.000Z`);
const debutDuJour = () => versDateBase(aujourdhui());
const estPassee = (date: Date | null) => date !== null && date < debutDuJour();

function versOffre(o: OffreBase): Offre {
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
    orderBy: { id: "desc" },
  });
  return offres.map(versOffre);
}

export async function recupererOffre(u: Utilisateur, id: number): Promise<Offre> {
  await cloturerExpirees();
  const offre = await prisma.offre.findFirst({ where: { id, ...visibles(u) } });
  if (!offre) throw new ErreurApi(404, "Cette offre n'existe pas.");
  return versOffre(offre);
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
  return versOffre(
    await prisma.offre.create({ data: { ...versColonnes(data), auteurId: u.id, validation } }),
  );
}

// L'auteur d'origine est conservé. Modifiée par l'entreprise, l'offre repasse en attente.
export async function modifierOffre(u: Utilisateur, id: number, data: OffreInput): Promise<Offre> {
  await offreModifiable(u, id);
  if (u.role === "entreprise") data = { ...data, entrepriseId: u.entrepriseId ?? -1 };
  await verifierEntreprise(data.entrepriseId);
  const revalidation =
    u.role === "entreprise" ? { validation: "en_attente", motifRefus: null } : {};
  return versOffre(
    await prisma.offre.update({ where: { id }, data: { ...versColonnes(data), ...revalidation } }),
  );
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
  return versOffre(await prisma.offre.update({ where: { id }, data: { statut } }));
}

export async function supprimerOffre(u: Utilisateur, id: number): Promise<void> {
  await offreModifiable(u, id);
  await prisma.offre.delete({ where: { id } });
}

// École / admin : valide ou refuse une offre proposée par une entreprise.
export async function validerOffre(
  id: number,
  decision: "validee" | "refusee",
  motif: string | null,
): Promise<Offre> {
  const offre = await prisma.offre.findUnique({ where: { id } });
  if (!offre) throw new ErreurApi(404, "Cette offre n'existe pas.");
  if (decision === "refusee" && !motif)
    throw new ErreurApi(400, "Indique le motif du refus.", { motif: "Le motif est obligatoire." });
  return versOffre(
    await prisma.offre.update({
      where: { id },
      data: { validation: decision, motifRefus: decision === "refusee" ? motif : null },
    }),
  );
}
