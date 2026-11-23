import { connection } from "next/server";
import { exigerRoleApi, repondre } from "@/lib/serveur/api";
import { listerFavoris } from "@/lib/serveur/favoris";

// GET /api/favoris → ids des offres en favori de l'étudiant connecté.
export async function GET() {
  await connection(); // lit la session : toujours à la requête, jamais pré-rendu
  return repondre(async () => listerFavoris((await exigerRoleApi("etudiant")).id));
}
