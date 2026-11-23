"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { exigerAdmin } from "@/lib/auth/session";
import {
  creerUtilisateur,
  modifierUtilisateur,
  nomComplet,
  ErreurCompte,
  roles,
  supprimerUtilisateur,
  type Role,
} from "@/lib/auth/utilisateurs";


// ---------- Comptes (admin uniquement) ----------

export type EtatCompte = {
  ok?: string;
  erreur?: string;
  champs?: Partial<
    Record<"prenom" | "nom" | "email" | "motDePasse" | "role" | "entrepriseId", string>
  >;
  // Valeurs saisies, pour re-remplir le formulaire après une erreur (jamais le mot de passe).
  valeurs?: { prenom: string; nom: string; email: string; role: string; entrepriseId: string };
};

type ChampsCompte = {
  prenom: string;
  nom: string;
  email: string;
  motDePasse: string;
  role: Role;
  entrepriseId: number | null;
};

// Lit et valide le formulaire de compte. En modification, le mot de passe est facultatif.
function lireCompte(
  formData: FormData,
  motDePasseObligatoire: boolean,
): { data: ChampsCompte; champs: NonNullable<EtatCompte["champs"]> } {
  const data: ChampsCompte = {
    prenom: String(formData.get("prenom") ?? "").trim(),
    nom: String(formData.get("nom") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    motDePasse: String(formData.get("motDePasse") ?? ""),
    role: String(formData.get("role") ?? "") as Role,
    entrepriseId: Number(formData.get("entrepriseId")) || null,
  };
  const champs: NonNullable<EtatCompte["champs"]> = {};
  if (!data.prenom) champs.prenom = "Le prénom est obligatoire.";
  if (!data.nom) champs.nom = "Le nom est obligatoire.";
  if (!data.email) champs.email = "Le mail est obligatoire.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))
    champs.email = "Saisis un mail valide, par exemple prenom.nom@exemple.fr.";
  if ((motDePasseObligatoire || data.motDePasse) && data.motDePasse.length < 8)
    champs.motDePasse = "Le mot de passe doit faire au moins 8 caractères.";
  if (!roles.includes(data.role)) champs.role = "Choisis un rôle.";
  else if (data.role === "entreprise" && !data.entrepriseId)
    champs.entrepriseId = "Choisis l'entreprise que ce compte représente.";
  return { data, champs };
}

function erreurMetier(err: unknown, data?: ChampsCompte): EtatCompte {
  if (!(err instanceof ErreurCompte)) throw err;
  const valeurs = data && saisies(data);
  return err.champ
    ? { champs: { [err.champ]: err.message }, valeurs }
    : { erreur: err.message, valeurs };
}

const saisies = ({ prenom, nom, email, role, entrepriseId }: ChampsCompte) => ({
  prenom,
  nom,
  email,
  role,
  entrepriseId: entrepriseId ? String(entrepriseId) : "",
});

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
    return { ok: `Le compte de ${nomComplet(compte)} a été créé.` };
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
    nom = nomComplet(
      await modifierUtilisateur(id, {
        prenom: data.prenom,
        nom: data.nom,
        email: data.email,
        role: data.role,
        entrepriseId: data.entrepriseId,
        motDePasse: data.motDePasse || undefined,
      }),
    );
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
