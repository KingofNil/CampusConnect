import { connection } from "next/server";
import { exigerPersonnelApi, exigerSessionApi, lireJson, repondre } from "@/lib/serveur/api";
import { creerEntreprise, lireEntreprise, listerEntreprises } from "@/lib/serveur/entreprises";

// GET /api/entreprises : tout compte connecté (les étudiants voient le contact des entreprises).
export async function GET() {
  await connection(); // lit la session : toujours à la requête, jamais pré-rendu
  return repondre(async () => {
    await exigerSessionApi();
    return listerEntreprises();
  });
}

// POST /api/entreprises : école et admin.
export async function POST(request: Request) {
  return repondre(async () => {
    await exigerPersonnelApi();
    return creerEntreprise(lireEntreprise(await lireJson(request)));
  });
}
