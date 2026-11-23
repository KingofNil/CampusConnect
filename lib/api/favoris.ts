// Favoris de l'étudiant connecté (voir app/api/favoris).
//   GET    /favoris          → ids des offres en favori
//   PUT    /favoris/:offreId → ajoute
//   DELETE /favoris/:offreId → retire

import { API_URL, requete } from "@/lib/api/client";

const URL_FAVORIS = `${API_URL}/favoris`;

export function listerFavoris(): Promise<number[]> {
  return requete<number[]>(URL_FAVORIS);
}

export function ajouterFavori(offreId: number): Promise<void> {
  return requete<void>(`${URL_FAVORIS}/${offreId}`, { method: "PUT" });
}

export function retirerFavori(offreId: number): Promise<void> {
  return requete<void>(`${URL_FAVORIS}/${offreId}`, { method: "DELETE" });
}
