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
      <div className="grid w-full max-w-3xl gap-6 md:grid-cols-2">
        <CarteChoix
          href="/gestion/entreprise"
          icone={<Building2 size={22} />}
          titre="Entreprises"
          texte="Crée, modifie ou supprime les fiches des entreprises partenaires."
        />
        <CarteChoix
          href="/gestion/offre"
          icone={<Briefcase size={22} />}
          titre="Offres"
          texte="Crée, modifie, clôture ou supprime les offres."
        />
      </div>
    </div>
  );
}
