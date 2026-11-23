// Requêtes API pour les fiches entreprise.
//
// Tant que NEXT_PUBLIC_API_URL n'est pas défini, les fonctions travaillent sur
// les données en dur (lib/entreprises.ts), gardées en mémoire côté navigateur :
// les ajouts, modifications et suppressions tiennent jusqu'au rechargement.
//
// Quand l'API existera, il suffira de définir dans .env.local :
//   NEXT_PUBLIC_API_URL=https://api.exemple.fr
// Routes attendues :
//   GET    /entreprises        → Entreprise[]
//   GET    /entreprises/:id    → Entreprise (404 si absente)
//   POST   /entreprises        → Entreprise créée (corps : EntrepriseInput)
//   PUT    /entreprises/:id    → Entreprise modifiée (corps : EntrepriseInput)
//   DELETE /entreprises/:id    → 204

import {
  entreprisesDemo,
  type Entreprise,
  type EntrepriseInput,
} from "@/lib/entreprises";

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
const URL_ENTREPRISES = `${API_URL}/entreprises`;

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function requete<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) {
    throw new ApiError(
      `La requête a échoué (${res.status} ${res.statusText}).`,
      res.status,
    );
  }
  // 204 No Content : rien à lire
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// ---------- Données en dur (en attendant l'API) ----------

let memoire: Entreprise[] = entreprisesDemo.map((e) => ({ ...e }));

// Simule un petit délai réseau pour voir les états de chargement.
const attendre = () => new Promise((r) => setTimeout(r, 200));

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

export async function supprimerEntreprise(id: number): Promise<void> {
  if (API_URL)
    return requete<void>(`${URL_ENTREPRISES}/${id}`, { method: "DELETE" });

  await attendre();
  if (!memoire.some((e) => e.id === id)) introuvable(id);
  memoire = memoire.filter((e) => e.id !== id);
}
