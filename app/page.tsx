import Image from "next/image";
import Link from "next/link";
import { Building2, GraduationCap, School } from "lucide-react";
import CarteChoix from "@/components/CarteChoix";
import logo from "@/public/logo/logo_campus_connect.png";

// Page d'accueil : choix de l'espace. Entreprise et école partagent la même connexion.
export default function Accueil() {
  return (
    <>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-[1280px] items-center px-8 py-3">
          <Link href="/" aria-label="CampusConnect, accueil">
            <Image src={logo} alt="CampusConnect" priority className="h-[42px] w-auto" />
          </Link>
        </div>
      </header>

      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-8 py-16">
        <h1 className="sr-only">CampusConnect : choisis ton espace</h1>

        {/* Formes décoratives en fond */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -top-32 -left-32 size-[28rem] rounded-full bg-coral-soft blur-3xl" />
          <div className="absolute -right-32 -bottom-40 size-[32rem] rounded-full bg-plum-soft blur-3xl" />
        </div>

        <div className="relative grid w-full max-w-6xl gap-6 md:grid-cols-3">
          <CarteChoix
            href="/connexion/etudiant"
            accent="coral"
            icone={<GraduationCap size={36} />}
            titre="Étudiant"
            texte="Cherche des offres de stage et d'alternance, et garde tes favoris."
            action="Espace étudiant"
          />
          <CarteChoix
            href="/connexion"
            icone={<Building2 size={36} />}
            titre="Entreprise"
            texte="Publie tes offres et tiens ta fiche à jour. L'école valide chaque changement."
            action="Espace entreprise"
          />
          <CarteChoix
            href="/connexion"
            icone={<School size={36} />}
            titre="École"
            texte="Gère les partenaires, les offres, les comptes et les validations."
            action="Espace école"
          />
        </div>
      </main>
    </>
  );
}
