import Image from "next/image";
import { GraduationCap, School } from "lucide-react";
import CarteChoix from "@/components/CarteChoix";
import logo from "@/public/logo/logo_campus_connect.png";

// Page d'accueil : choix entre l'espace étudiant et l'espace gérant (école).
export default function Accueil() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-8 py-12">
      <h1 className="sr-only">CampusConnect : choisis ton espace</h1>
      <Image src={logo} alt="CampusConnect" priority className="h-[56px] w-auto" />
      <div className="mt-10 grid w-full max-w-3xl gap-6 md:grid-cols-2">
        <CarteChoix
          href="/offres"
          accent="coral"
          icone={<GraduationCap size={22} />}
          titre="Étudiant"
          texte="Consulte les offres de stage et d'alternance ouvertes."
        />
        <CarteChoix
          href="/gestion"
          icone={<School size={22} />}
          titre="Gérant"
          texte="Gère les entreprises partenaires et leurs offres."
        />
      </div>
    </main>
  );
}
