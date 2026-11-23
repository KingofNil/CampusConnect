import { exigerRoleApi, lireId, repondre } from "@/lib/serveur/api";
import { ajouterFavori, retirerFavori } from "@/lib/serveur/favoris";

type Ctx = RouteContext<"/api/favoris/[offreId]">;

// PUT : ajoute l'offre aux favoris (idempotent). DELETE : la retire.
export async function PUT(_request: Request, ctx: Ctx) {
  return repondre(async () => {
    const etudiant = await exigerRoleApi("etudiant");
    await ajouterFavori(etudiant.id, lireId((await ctx.params).offreId));
  });
}

export async function DELETE(_request: Request, ctx: Ctx) {
  return repondre(async () => {
    const etudiant = await exigerRoleApi("etudiant");
    await retirerFavori(etudiant.id, lireId((await ctx.params).offreId));
  });
}
