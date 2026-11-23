// Modifications de fiche proposées par un compte entreprise (voir app/api/modifications).
//
//   GET  /modifications                       → école : demandes en attente ; entreprise : son historique
//   POST /modifications (multipart)           → entreprise : propose sa fiche (+ logo facultatif)
//   POST /modifications/:id/validation        → école / admin : { decision, motif }

import { API_URL, requete } from "@/lib/api/client";
import type { EntrepriseInput, ModificationEntreprise } from "@/lib/entreprises";

const URL_MODIFICATIONS = `${API_URL}/modifications`;

export function listerModifications(): Promise<ModificationEntreprise[]> {
  return requete<ModificationEntreprise[]>(URL_MODIFICATIONS);
}

export function proposerModification(
  data: EntrepriseInput,
  logo: File | null,
): Promise<ModificationEntreprise> {
  const corps = new FormData();
  for (const [champ, valeur] of Object.entries(data)) corps.set(champ, valeur ?? "");
  if (logo) corps.set("logo", logo);
  return requete<ModificationEntreprise>(URL_MODIFICATIONS, { method: "POST", body: corps });
}

export function traiterModification(
  id: number,
  decision: "validee" | "refusee",
  motif?: string,
): Promise<ModificationEntreprise> {
  return requete<ModificationEntreprise>(`${URL_MODIFICATIONS}/${id}/validation`, {
    method: "POST",
    body: JSON.stringify({ decision, motif }),
  });
}
