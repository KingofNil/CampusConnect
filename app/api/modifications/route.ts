import { connection } from "next/server";
import {
  ErreurApi,
  exigerEntrepriseApi,
  exigerSessionApi,
  repondre,
} from "@/lib/serveur/api";
import { lireEntreprise, lireFichierLogo } from "@/lib/serveur/entreprises";
import {
  listerModificationsEnAttente,
  listerModificationsEntreprise,
  proposerModification,
} from "@/lib/serveur/modifications";
import { CHAMPS_ENTREPRISE } from "@/lib/entreprises";
import { estPersonnelEcole } from "@/lib/roles";

// GET : école → demandes en attente ; entreprise → historique de ses demandes.
export async function GET() {
  await connection(); // lit la session : toujours à la requête, jamais pré-rendu
  return repondre(async () => {
    const u = await exigerSessionApi();
    if (estPersonnelEcole(u.role)) return listerModificationsEnAttente();
    if (u.role === "entreprise" && u.entrepriseId)
      return listerModificationsEntreprise(u.entrepriseId);
    throw new ErreurApi(403, "Ton compte n'a pas accès à cette action.");
  });
}

// POST (multipart) : un compte entreprise propose une nouvelle version de sa fiche
// (+ un logo facultatif). Elle remplace sa demande en attente précédente.
export async function POST(request: Request) {
  return repondre(async () => {
    const u = await exigerEntrepriseApi();
    const formData = await request.formData();
    const champs = Object.fromEntries(CHAMPS_ENTREPRISE.map((c) => [c, formData.get(c)]));
    const data = lireEntreprise(champs);
    const logo = await lireFichierLogo(formData);
    return proposerModification(u.entrepriseId, u.id, data, logo);
  });
}
