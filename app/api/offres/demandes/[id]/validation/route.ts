import {
  ErreurApi,
  exigerPersonnelApi,
  lireId,
  lireJson,
  repondre,
  texteOuNull,
} from "@/lib/serveur/api";
import { traiterDemandeOffre } from "@/lib/serveur/offres";

// POST { decision, motif? } : validée → la nouvelle version remplace la version publiée.
export async function POST(
  request: Request,
  ctx: RouteContext<"/api/offres/demandes/[id]/validation">,
) {
  return repondre(async () => {
    await exigerPersonnelApi();
    const id = lireId((await ctx.params).id);
    const { decision, motif } = await lireJson(request);
    if (decision !== "validee" && decision !== "refusee")
      throw new ErreurApi(400, "decision doit valoir « validee » ou « refusee ».");
    await traiterDemandeOffre(id, decision, texteOuNull(motif));
  });
}
