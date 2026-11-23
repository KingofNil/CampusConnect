// Requêtes API pour les offres.
//
// Même principe que lib/api/entreprises.ts : sans NEXT_PUBLIC_API_URL, on
// travaille sur les données en dur (lib/offres.ts) gardées en mémoire.
//
// Routes attendues :
//   GET    /offres                    → Offre[]
//   GET    /offres?entreprise_id=:id  → Offre[] de cette entreprise
//   GET    /offres?statut=ouverte     → Offre[] ouvertes (page étudiant /offres)
//                                       (les deux filtres peuvent se combiner)
//   GET    /offres/:id                → Offre (404 si absente)
//   POST   /offres                    → Offre créée (corps : OffreInput)
//   PUT    /offres/:id                → Offre modifiée (corps : OffreInput)
//   PATCH  /offres/:id                → Offre modifiée (corps : { statut })
//   DELETE /offres/:id                → 204
//
// Règle métier : une offre dont la date limite est passée est clôturée.
// L'API devra l'appliquer aussi ; en attendant, on le fait ici.

import { API_URL, ApiError, attendre, requete } from "@/lib/api/client";
import {
  estExpiree,
  offresGestionDemo,
  type Offre,
  type OffreInput,
  type StatutOffre,
} from "@/lib/offres";

const URL_OFFRES = `${API_URL}/offres`;

// ---------- Données en dur (en attendant l'API) ----------

let memoire: Offre[] = offresGestionDemo.map((o) => ({ ...o }));

function introuvable(id: number): never {
  throw new ApiError(`Offre ${id} introuvable.`, 404);
}

// Clôture une offre expirée avant de l'enregistrer ou de la renvoyer.
function cloturerSiExpiree<T extends Pick<Offre, "statut" | "date_limite">>(o: T): T {
  return estExpiree(o) && o.statut !== "clôturée" ? { ...o, statut: "clôturée" } : o;
}

// ---------- Fonctions exportées ----------

export type FiltreOffres = { entreprise_id?: number; statut?: StatutOffre };

export async function listerOffres(filtre: FiltreOffres = {}): Promise<Offre[]> {
  const garder = (o: Offre) =>
    (filtre.entreprise_id === undefined || o.entreprise_id === filtre.entreprise_id) &&
    (filtre.statut === undefined || o.statut === filtre.statut);

  if (API_URL) {
    const params = new URLSearchParams();
    if (filtre.entreprise_id !== undefined)
      params.set("entreprise_id", String(filtre.entreprise_id));
    if (filtre.statut) params.set("statut", filtre.statut);
    const query = params.size ? `?${params}` : "";
    const offres = await requete<Offre[]>(`${URL_OFFRES}${query}`, { cache: "no-store" });
    // On clôture puis refiltre : une offre expirée ne passe jamais pour ouverte,
    // même si l'API ne l'a pas encore clôturée.
    return offres.map(cloturerSiExpiree).filter(garder);
  }

  await attendre();
  memoire = memoire.map(cloturerSiExpiree);
  return memoire.filter(garder).map((o) => ({ ...o }));
}

export async function recupererOffre(id: number): Promise<Offre> {
  if (API_URL)
    return cloturerSiExpiree(
      await requete<Offre>(`${URL_OFFRES}/${id}`, { cache: "no-store" }),
    );

  await attendre();
  const offre = memoire.find((o) => o.id === id);
  return offre ? cloturerSiExpiree({ ...offre }) : introuvable(id);
}

export async function creerOffre(data: OffreInput): Promise<Offre> {
  const corps = cloturerSiExpiree(data);
  if (API_URL)
    return requete<Offre>(URL_OFFRES, { method: "POST", body: JSON.stringify(corps) });

  await attendre();
  const id = Math.max(0, ...memoire.map((o) => o.id)) + 1;
  const offre = { id, ...corps };
  memoire = [...memoire, offre];
  return { ...offre };
}

export async function modifierOffre(id: number, data: OffreInput): Promise<Offre> {
  const corps = cloturerSiExpiree(data);
  if (API_URL)
    return requete<Offre>(`${URL_OFFRES}/${id}`, { method: "PUT", body: JSON.stringify(corps) });

  await attendre();
  if (!memoire.some((o) => o.id === id)) introuvable(id);
  const offre = { id, ...corps };
  memoire = memoire.map((o) => (o.id === id ? offre : o));
  return { ...offre };
}

export async function changerStatutOffre(id: number, statut: StatutOffre): Promise<Offre> {
  if (API_URL)
    return requete<Offre>(`${URL_OFFRES}/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ statut }),
    });

  await attendre();
  const offre = memoire.find((o) => o.id === id) ?? introuvable(id);
  if (statut === "ouverte" && estExpiree(offre))
    throw new ApiError(
      "La date limite est passée : modifie-la avant de rouvrir l'offre.",
      409,
    );
  const modifiee = { ...offre, statut };
  memoire = memoire.map((o) => (o.id === id ? modifiee : o));
  return { ...modifiee };
}

export async function supprimerOffre(id: number): Promise<void> {
  if (API_URL) return requete<void>(`${URL_OFFRES}/${id}`, { method: "DELETE" });

  await attendre();
  if (!memoire.some((o) => o.id === id)) introuvable(id);
  memoire = memoire.filter((o) => o.id !== id);
}
