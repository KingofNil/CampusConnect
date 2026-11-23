import {
  ErreurApi,
  exigerPersonnelApi,
  lireId,
  lireJson,
  repondre,
  texteOuNull,
} from "@/lib/serveur/api";
import { validerOffre } from "@/lib/serveur/offres";

// POST { decision: "validee" | "refusee", motif? } : nouvelle offre proposée par une entreprise.
// Réservé à l'école et à l'admin.
export async function POST(request: Request, ctx: RouteContext<"/api/offres/[id]/validation">) {
  return repondre(async () => {
    const u = await exigerPersonnelApi();
    const id = lireId((await ctx.params).id);
    const { decision, motif } = await lireJson(request);
    if (decision !== "validee" && decision !== "refusee")
      throw new ErreurApi(400, "decision doit valoir « validee » ou « refusee ».");
    return validerOffre(u, id, decision, texteOuNull(motif));
  });
}
