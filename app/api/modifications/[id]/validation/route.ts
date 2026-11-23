import {
  ErreurApi,
  exigerPersonnelApi,
  lireId,
  lireJson,
  repondre,
  texteOuNull,
} from "@/lib/serveur/api";
import { traiterModification } from "@/lib/serveur/modifications";

// POST { decision, motif? } : l'école valide (la fiche est mise à jour) ou refuse.
export async function POST(
  request: Request,
  ctx: RouteContext<"/api/modifications/[id]/validation">,
) {
  return repondre(async () => {
    await exigerPersonnelApi();
    const id = lireId((await ctx.params).id);
    const { decision, motif } = await lireJson(request);
    if (decision !== "validee" && decision !== "refusee")
      throw new ErreurApi(400, "decision doit valoir « validee » ou « refusee ».");
    return traiterModification(id, decision, texteOuNull(motif));
  });
}
