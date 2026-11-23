import { connection } from "next/server";
import { exigerPersonnelApi, repondre } from "@/lib/serveur/api";
import { listerDemandesOffres } from "@/lib/serveur/offres";

// GET : modifications d'offres publiées en attente, avec la version actuelle (école / admin).
export async function GET() {
  await connection(); // lit la session : toujours à la requête, jamais pré-rendu
  return repondre(async () => listerDemandesOffres(await exigerPersonnelApi()));
}
