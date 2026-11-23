import "server-only";
import { prisma } from "@/lib/db";
import { ErreurApi } from "@/lib/serveur/api";

// Favoris d'un étudiant (table favori). Seules les offres validées peuvent être ajoutées.

export async function listerFavoris(utilisateurId: number): Promise<number[]> {
  const favoris = await prisma.favori.findMany({
    where: { utilisateurId },
    select: { offreId: true },
    orderBy: { createdAt: "desc" },
  });
  return favoris.map((f) => f.offreId);
}

export async function ajouterFavori(utilisateurId: number, offreId: number): Promise<void> {
  const offre = await prisma.offre.count({ where: { id: offreId, validation: "validee" } });
  if (!offre) throw new ErreurApi(404, "Cette offre n'existe pas.");
  await prisma.favori.upsert({
    where: { utilisateurId_offreId: { utilisateurId, offreId } },
    create: { utilisateurId, offreId },
    update: {},
  });
}

export async function retirerFavori(utilisateurId: number, offreId: number): Promise<void> {
  await prisma.favori.deleteMany({ where: { utilisateurId, offreId } });
}
