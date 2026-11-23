import { ErreurApi, exigerSessionApi, lireId, lireJson, repondre } from "@/lib/serveur/api";
import {
  changerStatut,
  lireOffre,
  modifierOffre,
  recupererOffre,
  supprimerOffre,
} from "@/lib/serveur/offres";
import { estStatut } from "@/lib/validation";

type Ctx = RouteContext<"/api/offres/[id]">;

export async function GET(_request: Request, ctx: Ctx) {
  return repondre(async () => {
    const utilisateur = await exigerSessionApi();
    return recupererOffre(utilisateur, lireId((await ctx.params).id));
  });
}

export async function PUT(request: Request, ctx: Ctx) {
  return repondre(async () => {
    const utilisateur = await exigerSessionApi();
    const id = lireId((await ctx.params).id);
    return modifierOffre(utilisateur, id, lireOffre(await lireJson(request)));
  });
}

// PATCH { statut } : interrupteur ouverte / clôturée.
export async function PATCH(request: Request, ctx: Ctx) {
  return repondre(async () => {
    const utilisateur = await exigerSessionApi();
    const id = lireId((await ctx.params).id);
    const { statut } = await lireJson(request);
    if (!estStatut(statut))
      throw new ErreurApi(400, "statut doit valoir « ouverte » ou « clôturée ».");
    return changerStatut(utilisateur, id, statut);
  });
}

export async function DELETE(_request: Request, ctx: Ctx) {
  return repondre(async () => {
    const utilisateur = await exigerSessionApi();
    await supprimerOffre(utilisateur, lireId((await ctx.params).id));
  });
}
