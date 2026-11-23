import { ErreurApi, exigerSessionApi, lireId, repondre } from "@/lib/serveur/api";
import { reponseImage } from "@/lib/serveur/image";
import { lireLogoModification } from "@/lib/serveur/modifications";
import { estPersonnelEcole } from "@/lib/roles";

// Logo proposé dans une demande : visible par l'école et par l'entreprise concernée.
export async function GET(_request: Request, ctx: RouteContext<"/api/modifications/[id]/logo">) {
  try {
    const u = await exigerSessionApi();
    const logo = await lireLogoModification(lireId((await ctx.params).id));
    if (!estPersonnelEcole(u.role) && u.entrepriseId !== logo.entrepriseId)
      throw new ErreurApi(404, "Pas de logo pour cette demande.");
    return reponseImage(logo.octets, logo.type, "private, no-cache");
  } catch (err) {
    return repondre(async () => {
      throw err;
    });
  }
}
