// Requêtes API pour les fiches entreprise.
// Voir lib/api/client.ts pour le branchement sur la vraie API.
//
// Routes attendues :
//   GET    /entreprises        → Entreprise[]
//   GET    /entreprises/:id    → Entreprise (404 si absente)
//   POST   /entreprises        → Entreprise créée (corps : EntrepriseInput)
//   PUT    /entreprises/:id    → Entreprise modifiée (corps : EntrepriseInput)
//   DELETE /entreprises/:id    → 204
//
// Supprimer une entreprise supprime d'abord ses offres (voir supprimerEntreprise).

import { API_URL, ApiError, attendre, requete } from "@/lib/api/client";
import { listerOffres, supprimerOffre } from "@/lib/api/offres";
import {
  entreprisesDemo,
  type Entreprise,
  type EntrepriseInput,
} from "@/lib/entreprises";

const URL_ENTREPRISES = `${API_URL}/entreprises`;

// ---------- Données en dur (en attendant l'API) ----------

let memoire: Entreprise[] = entreprisesDemo.map((e) => ({ ...e }));

function introuvable(id: number): never {
  throw new ApiError(`Entreprise ${id} introuvable.`, 404);
}

// ---------- Fonctions exportées ----------

export async function listerEntreprises(): Promise<Entreprise[]> {
  if (API_URL) return requete<Entreprise[]>(URL_ENTREPRISES, { cache: "no-store" });

  await attendre();
  return memoire.map((e) => ({ ...e }));
}

export async function recupererEntreprise(id: number): Promise<Entreprise> {
  if (API_URL)
    return requete<Entreprise>(`${URL_ENTREPRISES}/${id}`, { cache: "no-store" });

  await attendre();
  const entreprise = memoire.find((e) => e.id === id);
  return entreprise ? { ...entreprise } : introuvable(id);
}

export async function creerEntreprise(data: EntrepriseInput): Promise<Entreprise> {
  if (API_URL)
    return requete<Entreprise>(URL_ENTREPRISES, {
      method: "POST",
      body: JSON.stringify(data),
    });

  await attendre();
  const id = Math.max(0, ...memoire.map((e) => e.id)) + 1;
  const entreprise = { id, ...data };
  memoire = [...memoire, entreprise];
  return { ...entreprise };
}

export async function modifierEntreprise(
  id: number,
  data: EntrepriseInput,
): Promise<Entreprise> {
  if (API_URL)
    return requete<Entreprise>(`${URL_ENTREPRISES}/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });

  await attendre();
  if (!memoire.some((e) => e.id === id)) introuvable(id);
  const entreprise = { id, ...data };
  memoire = memoire.map((e) => (e.id === id ? entreprise : e));
  return { ...entreprise };
}

// Supprime l'entreprise ET ses offres :
// 1. supprime chaque offre rattachée ;
// 2. vérifie auprès de l'API qu'il n'en reste aucune ;
// 3. seulement alors, supprime l'entreprise.
// Si une étape échoue, l'entreprise n'est pas supprimée.
export async function supprimerEntreprise(id: number): Promise<{ offresSupprimees: number }> {
  const offres = await listerOffres({ entreprise_id: id });
  // allSettled : on tente toutes les suppressions, la vérification ci-dessous tranche.
  await Promise.allSettled(offres.map((o) => supprimerOffre(o.id)));

  const restantes = await listerOffres({ entreprise_id: id });
  if (restantes.length > 0)
    throw new ApiError(
      `${restantes.length} offre${restantes.length > 1 ? "s n'ont" : " n'a"} pas pu être supprimée${restantes.length > 1 ? "s" : ""} : l'entreprise est conservée.`,
      409,
    );

  if (API_URL) {
    await requete<void>(`${URL_ENTREPRISES}/${id}`, { method: "DELETE" });
  } else {
    await attendre();
    if (!memoire.some((e) => e.id === id)) introuvable(id);
    memoire = memoire.filter((e) => e.id !== id);
  }
  return { offresSupprimees: offres.length };
}
