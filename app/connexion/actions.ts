"use server";

import { redirect } from "next/navigation";
import { fermerSession, ouvrirSession } from "@/lib/auth/session";
import { comptesDemo, connexionDemoActive } from "@/lib/auth/demo";
import { trouverUtilisateurParEmail, verifierIdentifiants } from "@/lib/auth/utilisateurs";
import { espaceDuRole, estRole } from "@/lib/roles";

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
    champs.email = "Saisis un mail valide, par exemple prenom.nom@exemple.fr.";
  if (!motDePasse) champs.motDePasse = "Le mot de passe est obligatoire.";
  if (champs.email || champs.motDePasse) return { champs, email };

  const utilisateur = await verifierIdentifiants(email, motDePasse);
  // Même message dans les deux cas : on ne révèle pas si le mail existe.
  if (!utilisateur) return { erreur: "Mail ou mot de passe incorrect.", email };

  try {
    await ouvrirSession({ utilisateurId: utilisateur.id, role: utilisateur.role });
  } catch (err) {
    // Typiquement : SESSION_SECRET absent en production. Le détail va dans les logs
    // du serveur (pm2 logs), l'utilisateur voit un message clair au lieu d'une page d'erreur.
    console.error("[connexion] impossible d'ouvrir la session :", err);
    return {
      erreur:
        "La connexion est indisponible : le serveur n'est pas configuré (SESSION_SECRET). Contacte l'administrateur.",
      email,
    };
  }
  // Chaque rôle arrive dans son espace, quelle que soit la page de connexion utilisée.
  redirect(espaceDuRole(utilisateur.role));
}

// Connexion rapide (présentation) : connecte au compte de démo du rôle choisi.
// Refusée côté serveur si la connexion de démo n'est pas activée (voir lib/auth/demo.ts).
export async function seConnecterDemo(
  _etat: EtatConnexion | undefined,
  formData: FormData,
): Promise<EtatConnexion> {
  const role = formData.get("role");
  if (!connexionDemoActive() || !estRole(role))
    return { erreur: "La connexion rapide n'est pas disponible." };

  const utilisateur = await trouverUtilisateurParEmail(comptesDemo[role]);
  if (!utilisateur)
    return { erreur: `Le compte de démo ${comptesDemo[role]} n'existe pas (lance npm run db:seed).` };

  await ouvrirSession({ utilisateurId: utilisateur.id, role: utilisateur.role });
  redirect(espaceDuRole(utilisateur.role));
}

// Déconnexion (tous les espaces).
export async function seDeconnecter() {
  await fermerSession();
  redirect("/");
}
