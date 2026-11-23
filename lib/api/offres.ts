// Requêtes API pour les offres (voir app/api/offres).
//
//   GET    /offres?entrepriseId=&statut=&validation=  → Offre[] (selon le rôle)
//   GET    /offres/:id                                → Offre
//   POST   /offres                                    → Offre créée (école : validée ; entreprise : en attente)
//   PUT    /offres/:id                                → Offre modifiée (entreprise : repasse en attente)
//   PATCH  /offres/:id   { statut }                   → Offre modifiée
//   DELETE /offres/:id                                → 204
//   POST   /offres/:id/validation { decision, motif } → Offre : nouvelle offre (école / admin)
//   GET    /offres/demandes                           → modifications d'offres publiées en attente
//   POST   /offres/demandes/:id/validation            → valide / refuse une modification
//
// Règle métier : une offre dont la date limite est passée est clôturée (appliquée en base).
// Le navigateur la réapplique par sécurité (statutEffectif dans lib/offres.ts).

import { API_URL, requete } from "@/lib/api/client";
import {
  estExpiree,
  type DemandeOffreAValider,
  type Offre,
  type OffreInput,
  type StatutOffre,
  type StatutValidation,
} from "@/lib/offres";

const URL_OFFRES = `${API_URL}/offres`;

function cloturerSiExpiree(o: Offre): Offre {
  return estExpiree(o) && o.statut !== "clôturée" ? { ...o, statut: "clôturée" } : o;
}

export type FiltreOffres = {
  entrepriseId?: number;
  statut?: StatutOffre;
  validation?: StatutValidation;
};

export async function listerOffres(filtre: FiltreOffres = {}): Promise<Offre[]> {
  const params = new URLSearchParams();
  if (filtre.entrepriseId !== undefined) params.set("entrepriseId", String(filtre.entrepriseId));
  if (filtre.statut) params.set("statut", filtre.statut);
  if (filtre.validation) params.set("validation", filtre.validation);
  const query = params.size ? `?${params}` : "";
  const offres = await requete<Offre[]>(`${URL_OFFRES}${query}`);
  return offres
    .map(cloturerSiExpiree)
    .filter((o) => filtre.statut === undefined || o.statut === filtre.statut);
}

export async function recupererOffre(id: number): Promise<Offre> {
  return cloturerSiExpiree(await requete<Offre>(`${URL_OFFRES}/${id}`));
}

// L'auteur est l'utilisateur connecté (déduit de la session par le serveur).
export function creerOffre(data: OffreInput): Promise<Offre> {
  return requete<Offre>(URL_OFFRES, { method: "POST", body: JSON.stringify(data) });
}

export function modifierOffre(id: number, data: OffreInput): Promise<Offre> {
  return requete<Offre>(`${URL_OFFRES}/${id}`, { method: "PUT", body: JSON.stringify(data) });
}

export function changerStatutOffre(id: number, statut: StatutOffre): Promise<Offre> {
  return requete<Offre>(`${URL_OFFRES}/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ statut }),
  });
}

export function supprimerOffre(id: number): Promise<void> {
  return requete<void>(`${URL_OFFRES}/${id}`, { method: "DELETE" });
}

// École / admin : valide ou refuse une offre proposée par une entreprise.
export function validerOffre(
  id: number,
  decision: "validee" | "refusee",
  motif?: string,
): Promise<Offre> {
  return requete<Offre>(`${URL_OFFRES}/${id}/validation`, {
    method: "POST",
    body: JSON.stringify({ decision, motif }),
  });
}

export function listerDemandesOffres(): Promise<DemandeOffreAValider[]> {
  return requete<DemandeOffreAValider[]>(`${URL_OFFRES}/demandes`);
}

export function traiterDemandeOffre(
  id: number,
  decision: "validee" | "refusee",
  motif?: string,
): Promise<void> {
  return requete<void>(`${URL_OFFRES}/demandes/${id}/validation`, {
    method: "POST",
    body: JSON.stringify({ decision, motif }),
  });
}
