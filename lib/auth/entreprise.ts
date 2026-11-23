import "server-only";
import { exigerRole } from "@/lib/auth/session";

// Compte entreprise connecté et id de sa fiche (null si aucune fiche n'est rattachée).
export async function entrepriseConnectee(): Promise<number | null> {
  const utilisateur = await exigerRole("entreprise");
  return utilisateur.entrepriseId;
}
