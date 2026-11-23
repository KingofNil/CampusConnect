// Requêtes API pour les fiches entreprise (voir app/api/entreprises).
//
//   GET    /entreprises          → Entreprise[]            (tout compte connecté)
//   GET    /entreprises/:id      → Entreprise              (tout compte connecté)
//   POST   /entreprises          → Entreprise créée        (école / admin)
//   PUT    /entreprises/:id      → Entreprise modifiée     (école / admin)
//   DELETE /entreprises/:id      → { offresSupprimees }    (école / admin)
//   PUT    /entreprises/:id/logo → Entreprise (multipart « logo »)  (école / admin)
//   DELETE /entreprises/:id/logo → Entreprise              (école / admin)
// Un compte entreprise modifie sa fiche via lib/api/modifications.ts (validation de l'école).
//
// La suppression retire d'abord les offres de l'entreprise, vérifie qu'il n'en
// reste aucune, puis supprime l'entreprise (transaction côté serveur).

import { API_URL, requete } from "@/lib/api/client";
import type { Entreprise, EntrepriseInput } from "@/lib/entreprises";

const URL_ENTREPRISES = `${API_URL}/entreprises`;

export function listerEntreprises(): Promise<Entreprise[]> {
  return requete<Entreprise[]>(URL_ENTREPRISES);
}

export function recupererEntreprise(id: number): Promise<Entreprise> {
  return requete<Entreprise>(`${URL_ENTREPRISES}/${id}`);
}

export function creerEntreprise(data: EntrepriseInput): Promise<Entreprise> {
  return requete<Entreprise>(URL_ENTREPRISES, { method: "POST", body: JSON.stringify(data) });
}

export function modifierEntreprise(id: number, data: EntrepriseInput): Promise<Entreprise> {
  return requete<Entreprise>(`${URL_ENTREPRISES}/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function supprimerEntreprise(id: number): Promise<{ offresSupprimees: number }> {
  return requete<{ offresSupprimees: number }>(`${URL_ENTREPRISES}/${id}`, {
    method: "DELETE",
  });
}

export function envoyerLogo(id: number, fichier: File): Promise<Entreprise> {
  const corps = new FormData();
  corps.set("logo", fichier);
  return requete<Entreprise>(`${URL_ENTREPRISES}/${id}/logo`, { method: "PUT", body: corps });
}

export function supprimerLogo(id: number): Promise<Entreprise> {
  return requete<Entreprise>(`${URL_ENTREPRISES}/${id}/logo`, { method: "DELETE" });
}
