import type { Metadata } from "next";
import EcranConnexion from "@/components/auth/EcranConnexion";

export const metadata: Metadata = {
  title: "Connexion entreprise et école · CampusConnect",
};

// Connexion des comptes entreprise, école et admin (même page pour les trois).
export default function PageConnexion() {
  return (
    <EcranConnexion
      titre="Espace entreprise et école"
      texte="Connecte-toi avec ton mail pour gérer ta fiche et tes offres, ou celles des partenaires."
      autre={{ href: "/connexion/etudiant", libelle: "Tu es étudiant ?" }}
    />
  );
}
