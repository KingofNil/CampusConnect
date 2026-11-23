"use server";

import { redirect } from "next/navigation";
import { ouvrirSession } from "@/lib/auth/session";
import { verifierIdentifiants } from "@/lib/auth/utilisateurs";

export type EtatConnexion = {
  erreur?: string;
  champs?: { email?: string; motDePasse?: string };
  email?: string; // pour re-remplir le champ après une erreur
};

export async function seConnecter(
  _etat: EtatConnexion | undefined,
  formData: FormData,
): Promise<EtatConnexion> {
  const email = String(formData.get("email") ?? "").trim();
  const motDePasse = String(formData.get("motDePasse") ?? "");

  const champs: EtatConnexion["champs"] = {};
  if (!email) champs.email = "Le mail est obligatoire.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    champs.email = "Saisis un mail valide, par exemple prenom.nom@ecole.fr.";
  if (!motDePasse) champs.motDePasse = "Le mot de passe est obligatoire.";
  if (champs.email || champs.motDePasse) return { champs, email };

  const utilisateur = await verifierIdentifiants(email, motDePasse);
  // Même message dans les deux cas : on ne révèle pas si le mail existe.
  if (!utilisateur) return { erreur: "Mail ou mot de passe incorrect.", email };

  await ouvrirSession({ utilisateurId: utilisateur.id, role: utilisateur.role });
  redirect("/gestion");
}
