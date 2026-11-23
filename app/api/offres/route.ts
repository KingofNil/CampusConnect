import type { NextRequest } from "next/server";
import { ErreurApi, exigerSessionApi, lireId, lireJson, repondre } from "@/lib/serveur/api";
import { creerOffre, lireOffre, listerOffres } from "@/lib/serveur/offres";
import { estStatut, estStatutValidation } from "@/lib/validation";

// GET /api/offres?entrepriseId=…&statut=ouverte&validation=en_attente
// Le résultat dépend du rôle : étudiant → offres validées ; entreprise → les siennes ; école → toutes.
export async function GET(request: NextRequest) {
  return repondre(async () => {
    const utilisateur = await exigerSessionApi();
    const params = request.nextUrl.searchParams;
    const entrepriseId = params.get("entrepriseId");
    const statut = params.get("statut");
    const validation = params.get("validation");
    if (statut !== null && !estStatut(statut))
      throw new ErreurApi(400, "statut doit valoir « ouverte » ou « clôturée ».");
    if (validation !== null && !estStatutValidation(validation))
      throw new ErreurApi(400, "validation doit valoir en_attente, validee ou refusee.");
    return listerOffres(utilisateur, {
      entrepriseId: entrepriseId !== null ? lireId(entrepriseId) : undefined,
      statut: statut ?? undefined,
      validation: validation ?? undefined,
    });
  });
}

// POST /api/offres : école (offre validée) ou entreprise (offre en attente, pour sa fiche).
export async function POST(request: Request) {
  return repondre(async () => {
    const utilisateur = await exigerSessionApi();
    return creerOffre(utilisateur, lireOffre(await lireJson(request)));
  });
}
