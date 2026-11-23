import type { Metadata } from "next";
import { Briefcase, Building2 } from "lucide-react";
import CarteChoix from "@/components/CarteChoix";

export const metadata: Metadata = {
  title: "Espace école · CampusConnect",
};

// Accueil de l'espace école : choix entre les entreprises et les offres.
export default function PageGestion() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center">
      <h1 className="sr-only">Espace école</h1>
      <div className="grid w-full max-w-4xl gap-8 md:grid-cols-2">
        <CarteChoix
          href="/gestion/entreprise"
          icone={<Building2 size={36} />}
          titre="Entreprises"
          texte="Crée, modifie ou supprime les fiches des entreprises partenaires."
          action="Gérer les entreprises"
        />
        <CarteChoix
          href="/gestion/offre"
          icone={<Briefcase size={36} />}
          titre="Offres"
          accent="coral"
          texte="Crée, modifie, clôture ou supprime les offres."
          action="Gérer les offres"
        />
      </div>
    </div>
  );
}
