"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { exigerAdmin, fermerSession, utilisateurConnecte } from "@/lib/auth/session";
import {
  creerUtilisateur,
  modifierUtilisateur,
  ErreurCompte,
  roles,
  supprimerUtilisateur,
  type Role,
} from "@/lib/auth/utilisateurs";

export async function seDeconnecter() {
  await fermerSession();
  redirect("/connexion");
}

// Id de l'utilisateur connecté, enregistré comme auteur d'une offre.
// (La future API devra le déduire elle-même de la session.)
export async function idUtilisateurConnecte(): Promise<number | null> {
  return (await utilisateurConnecte())?.id ?? null;
}

// ---------- Comptes (admin uniquement) ----------

export type EtatCompte = {
  ok?: string;
  erreur?: string;
  champs?: Partial<Record<"nom" | "email" | "motDePasse" | "role", string>>;
  // Valeurs saisies, pour re-remplir le formulaire après une erreur (jamais le mot de passe).
  valeurs?: { nom: string; email: string; role: string };
};

type ChampsCompte = { nom: string; email: string; motDePasse: string; role: Role };

// Lit et valide le formulaire de compte. En modification, le mot de passe est facultatif.
function lireCompte(
  formData: FormData,
  motDePasseObligatoire: boolean,
): { data: ChampsCompte; champs: NonNullable<EtatCompte["champs"]> } {
  const data: ChampsCompte = {
    nom: String(formData.get("nom") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    motDePasse: String(formData.get("motDePasse") ?? ""),
    role: String(formData.get("role") ?? "") as Role,
  };
  const champs: NonNullable<EtatCompte["champs"]> = {};
  if (!data.nom) champs.nom = "Le nom est obligatoire.";
  if (!data.email) champs.email = "Le mail est obligatoire.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))
    champs.email = "Saisis un mail valide, par exemple prenom.nom@ecole.fr.";
  if ((motDePasseObligatoire || data.motDePasse) && data.motDePasse.length < 8)
    champs.motDePasse = "Le mot de passe doit faire au moins 8 caractères.";
  if (!roles.includes(data.role)) champs.role = "Choisis un rôle.";
  return { data, champs };
}

function erreurMetier(err: unknown, data?: ChampsCompte): EtatCompte {
  if (!(err instanceof ErreurCompte)) throw err;
  const valeurs = data && saisies(data);
  return err.champ
    ? { champs: { [err.champ]: err.message }, valeurs }
    : { erreur: err.message, valeurs };
}

const saisies = ({ nom, email, role }: ChampsCompte) => ({ nom, email, role });

export async function creerCompte(
  _etat: EtatCompte | undefined,
  formData: FormData,
): Promise<EtatCompte> {
  await exigerAdmin(); // revérifié ici : on ne fait pas confiance au client

  const { data, champs } = lireCompte(formData, true);
  if (Object.keys(champs).length) return { champs, valeurs: saisies(data) };

  try {
    const compte = await creerUtilisateur(data);
    refresh();
    return { ok: `Le compte de ${compte.nom} a été créé.` };
  } catch (err) {
    return erreurMetier(err, data);
  }
}

// id est lié côté serveur avec .bind() dans la page de modification.
export async function modifierCompte(
  id: number,
  _etat: EtatCompte | undefined,
  formData: FormData,
): Promise<EtatCompte> {
  await exigerAdmin();

  const { data, champs } = lireCompte(formData, false);
  if (Object.keys(champs).length) return { champs, valeurs: saisies(data) };

  let nom: string;
  try {
    nom = (
      await modifierUtilisateur(id, {
        nom: data.nom,
        email: data.email,
        role: data.role,
        motDePasse: data.motDePasse || undefined,
      })
    ).nom;
  } catch (err) {
    return erreurMetier(err, data);
  }
  redirect(`/gestion/comptes?modifie=${encodeURIComponent(nom)}`);
}

export async function supprimerCompte(id: number): Promise<{ erreur?: string }> {
  const admin = await exigerAdmin();
  if (id === admin.id) return { erreur: "Tu ne peux pas supprimer ton propre compte." };
  try {
    await supprimerUtilisateur(id);
    refresh();
    return {};
  } catch (err) {
    return { erreur: erreurMetier(err).erreur ?? (err as Error).message };
  }
}
