import "server-only";
import { prisma } from "@/lib/db";
import type { ModificationEntreprise as ModifBase } from "@/lib/generated/prisma/client";
import type {
  EntrepriseInput,
  ModificationEntreprise,
  StatutValidation,
} from "@/lib/entreprises";
import { ErreurApi } from "@/lib/serveur/api";

// Modifications de fiche proposées par un compte entreprise.
// Rien n'est appliqué à la fiche tant qu'un compte école ne les a pas validées.
// Une entreprise n'a qu'une demande en attente à la fois : une nouvelle demande remplace la précédente.

type Ligne = Omit<ModifBase, "logo"> & {
  aLogo: boolean;
  auteur: { prenom: string | null; nom: string } | null;
};

function versModification(m: Ligne): ModificationEntreprise {
  return {
    id: m.id,
    entrepriseId: m.entrepriseId,
    nom: m.nom,
    secteur: m.secteur,
    ville: m.ville,
    siteWeb: m.siteWeb,
    email: m.email,
    tel: m.tel,
    logoUrl: m.aLogo ? `/api/modifications/${m.id}/logo` : null,
    statut: m.statut as StatutValidation,
    motifRefus: m.motifRefus,
    createdAt: m.createdAt.toISOString(),
    traiteeLe: m.traiteeLe ? m.traiteeLe.toISOString() : null,
    auteur: m.auteur ? [m.auteur.prenom, m.auteur.nom].filter(Boolean).join(" ") : null,
  };
}

// Colonnes lues (sans les octets du logo) + nom de l'auteur.
async function lire(where: { id?: number; entrepriseId?: number; statut?: string }) {
  const lignes = await prisma.modificationEntreprise.findMany({
    where,
    orderBy: { createdAt: "desc" },
    omit: { logo: true },
    include: { auteur: { select: { prenom: true, nom: true } } },
  });
  // Savoir s'il y a un logo sans charger les octets.
  const avecLogo = new Set(
    (
      await prisma.modificationEntreprise.findMany({
        where: { id: { in: lignes.map((l) => l.id) }, logo: { not: null } },
        select: { id: true },
      })
    ).map((l) => l.id),
  );
  return lignes.map((l) => versModification({ ...l, aLogo: avecLogo.has(l.id) }));
}

export function listerModificationsEnAttente(): Promise<ModificationEntreprise[]> {
  return lire({ statut: "en_attente" });
}

// Historique d'une entreprise (la plus récente en premier).
export function listerModificationsEntreprise(
  entrepriseId: number,
): Promise<ModificationEntreprise[]> {
  return lire({ entrepriseId });
}

export async function proposerModification(
  entrepriseId: number,
  auteurId: number,
  data: EntrepriseInput,
  logo: { octets: Uint8Array<ArrayBuffer>; type: string } | null,
): Promise<ModificationEntreprise> {
  const cree = await prisma.$transaction(async (tx) => {
    await tx.modificationEntreprise.deleteMany({ where: { entrepriseId, statut: "en_attente" } });
    return tx.modificationEntreprise.create({
      data: {
        entrepriseId,
        auteurId,
        ...data,
        logo: logo?.octets ?? null,
        logoType: logo?.type ?? null,
      },
      select: { id: true },
    });
  });
  return (await lire({ id: cree.id }))[0];
}

export async function lireLogoModification(
  id: number,
): Promise<{ octets: Uint8Array; type: string; entrepriseId: number }> {
  const m = await prisma.modificationEntreprise.findUnique({
    where: { id },
    select: { logo: true, logoType: true, entrepriseId: true },
  });
  if (!m?.logo || !m.logoType) throw new ErreurApi(404, "Pas de logo pour cette demande.");
  return { octets: m.logo, type: m.logoType, entrepriseId: m.entrepriseId };
}

// Validée : la fiche (et le logo s'il a été changé) est mise à jour dans la même transaction.
export async function traiterModification(
  id: number,
  decision: "validee" | "refusee",
  motif: string | null,
): Promise<ModificationEntreprise> {
  if (decision === "refusee" && !motif)
    throw new ErreurApi(400, "Indique le motif du refus.", { motif: "Le motif est obligatoire." });

  await prisma.$transaction(async (tx) => {
    const m = await tx.modificationEntreprise.findUnique({ where: { id } });
    if (!m) throw new ErreurApi(404, "Cette demande n'existe pas.");
    if (m.statut !== "en_attente") throw new ErreurApi(409, "Cette demande a déjà été traitée.");

    if (decision === "validee")
      await tx.entreprise.update({
        where: { id: m.entrepriseId },
        data: {
          nom: m.nom,
          secteur: m.secteur,
          ville: m.ville,
          siteWeb: m.siteWeb,
          email: m.email,
          tel: m.tel,
          ...(m.logo ? { logo: m.logo, logoType: m.logoType, logoMaj: new Date() } : {}),
        },
      });

    await tx.modificationEntreprise.update({
      where: { id },
      data: {
        statut: decision,
        motifRefus: decision === "refusee" ? motif : null,
        traiteeLe: new Date(),
      },
    });
  });
  return (await lire({ id }))[0];
}
