// Règles de validation partagées par les formulaires (navigateur) et l'API (serveur).
// Le serveur revérifie toujours : la validation du navigateur n'est qu'un confort.

import type { EntrepriseInput } from "@/lib/entreprises";
import { typesOffre, type OffreInput, type StatutOffre } from "@/lib/offres";

export type Erreurs<C extends string> = Partial<Record<C, string>>;

export const RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const RE_URL = /^https?:\/\/\S+\.\S+$/;
export const RE_TEL = /^(\+33\s?|0)[1-9]([\s.-]?\d{2}){4}$/;
export const RE_JOUR = /^\d{4}-\d{2}-\d{2}$/;

const LONGUEUR_MAX = 200; // garde-fou : SQLite n'applique pas les VARCHAR(n)
const DESCRIPTION_MAX = 5000;

const statuts: StatutOffre[] = ["ouverte", "clôturée"];

const trop = (v: string | null | undefined, max = LONGUEUR_MAX) => (v ?? "").length > max;

export function validerEntreprise(e: EntrepriseInput): Erreurs<keyof EntrepriseInput> {
  const err: Erreurs<keyof EntrepriseInput> = {};
  if (!e.nom?.trim()) err.nom = "Le nom de l'entreprise est obligatoire.";
  if (e.siteWeb && !RE_URL.test(e.siteWeb))
    err.siteWeb = "Saisis une URL complète, par exemple https://entreprise.fr.";
  if (e.email && !RE_EMAIL.test(e.email))
    err.email = "Saisis un mail valide, par exemple contact@entreprise.fr.";
  if (e.tel && !RE_TEL.test(e.tel))
    err.tel = "Saisis un numéro à 10 chiffres, par exemple 03 20 12 34 56.";
  for (const champ of ["nom", "secteur", "ville", "siteWeb", "email", "tel"] as const)
    if (!err[champ] && trop(e[champ])) err[champ] = `${LONGUEUR_MAX} caractères maximum.`;
  return err;
}

export function validerOffre(
  o: OffreInput,
): Erreurs<keyof OffreInput> {
  const err: Erreurs<keyof OffreInput> = {};
  if (!o.titre?.trim()) err.titre = "Le titre de l'offre est obligatoire.";
  else if (trop(o.titre)) err.titre = `${LONGUEUR_MAX} caractères maximum.`;
  if (!typesOffre.includes(o.type)) err.type = "Choisis le type de contrat.";
  if (!statuts.includes(o.statut)) err.statut = "Statut invalide.";
  if (!Number.isInteger(o.entrepriseId) || o.entrepriseId <= 0)
    err.entrepriseId = "Choisis l'entreprise qui propose l'offre.";
  if (o.dateLimite !== null && !RE_JOUR.test(o.dateLimite.slice(0, 10)))
    err.dateLimite = "Date limite invalide.";
  if (trop(o.description, DESCRIPTION_MAX))
    err.description = `${DESCRIPTION_MAX} caractères maximum.`;
  return err;
}

export function estStatut(v: unknown): v is StatutOffre {
  return statuts.includes(v as StatutOffre);
}

export function estStatutValidation(v: unknown): v is "en_attente" | "validee" | "refusee" {
  return v === "en_attente" || v === "validee" || v === "refusee";
}
