import type { Metadata } from "next";
import EcranConnexion from "@/components/auth/EcranConnexion";

export const metadata: Metadata = {
  title: "Connexion étudiant · CampusConnect",
};

export default function PageConnexionEtudiant() {
  return (
    <EcranConnexion
      titre="Espace étudiant"
      texte="Connecte-toi avec ton mail d'étudiant pour chercher des offres et gérer tes favoris."
      autre={{ href: "/connexion", libelle: "Tu es une entreprise ou l'école ?" }}
    />
  );
}
