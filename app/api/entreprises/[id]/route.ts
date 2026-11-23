import {
  exigerPersonnelApi,
  exigerSessionApi,
  lireId,
  lireJson,
  repondre,
} from "@/lib/serveur/api";
import {
  lireEntreprise,
  modifierEntreprise,
  recupererEntreprise,
  supprimerEntrepriseEtOffres,
} from "@/lib/serveur/entreprises";

type Ctx = RouteContext<"/api/entreprises/[id]">;

export async function GET(_request: Request, ctx: Ctx) {
  return repondre(async () => {
    await exigerSessionApi();
    return recupererEntreprise(lireId((await ctx.params).id));
  });
}

// Modification directe : école et admin. Une entreprise passe par /api/modifications.
export async function PUT(request: Request, ctx: Ctx) {
  return repondre(async () => {
    await exigerPersonnelApi();
    const id = lireId((await ctx.params).id);
    return modifierEntreprise(id, lireEntreprise(await lireJson(request)));
  });
}

// Supprime aussi les offres de l'entreprise (vérifiées avant suppression).
export async function DELETE(_request: Request, ctx: Ctx) {
  return repondre(async () => {
    await exigerPersonnelApi();
    return supprimerEntrepriseEtOffres(lireId((await ctx.params).id));
  });
}
