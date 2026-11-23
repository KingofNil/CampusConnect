import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import OffresEtudiant from "@/components/offres/OffresEtudiant";
import logo from "@/public/logo/logo_campus_connect.png";

export const metadata: Metadata = {
  title: "Offres de stage et d'alternance · CampusConnect",
};

// Page étudiant, en lecture seule : seulement les offres ouvertes.
export default function PageOffres() {
  return (
    <>
      <header className="sticky top-0 z-10 border-b border-line bg-surface">
        <nav className="mx-auto flex max-w-[1280px] items-center justify-between gap-6 px-8 py-3">
          <Link href="/" aria-label="CampusConnect, accueil">
            <Image src={logo} alt="CampusConnect" priority className="h-[42px] w-auto" />
          </Link>
          <ul className="flex items-center gap-2 text-body font-semibold text-ink-body">
            <li>
              <Link
                href="/offres"
                aria-current="page"
                className="rounded-md px-3 py-2 hover:bg-surface-subtle"
              >
                Offres
              </Link>
            </li>
            <li className="ml-2 hidden rounded-full bg-plum-soft px-3 py-1 text-caption font-medium text-plum sm:block">
              Espace étudiant
            </li>
          </ul>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-8 pt-12 pb-18">
        <h1 className="font-display text-h1 font-bold text-plum">
          Trouve ton stage ou ton alternance
        </h1>
        <p className="mt-2 text-body text-ink-muted">
          Les offres ouvertes des entreprises partenaires de l&apos;école, avec leur contact.
        </p>
        <div className="mt-8">
          <OffresEtudiant />
        </div>
      </main>
    </>
  );
}
