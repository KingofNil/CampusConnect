import Image from "next/image";
import Link from "next/link";
import logo from "@/public/logo/logo_campus_connect.png";

// Espace école : gestion des entreprises partenaires (et plus tard des offres).
export default function GestionLayout({ children }: LayoutProps<"/gestion">) {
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
                href="/gestion/entreprise"
                className="rounded-md px-3 py-2 hover:bg-surface-subtle"
              >
                Entreprises
              </Link>
            </li>
            <li>
              <Link
                href="/gestion/offre"
                className="rounded-md px-3 py-2 hover:bg-surface-subtle"
              >
                Offres
              </Link>
            </li>
            <li className="ml-2 hidden sm:block">
              <Link
                href="/gestion"
                className="rounded-full bg-plum-soft px-3 py-1 text-caption font-medium text-plum hover:bg-surface-subtle"
              >
                Espace école
              </Link>
            </li>
          </ul>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-8 pt-12 pb-18">
        {children}
      </main>
    </>
  );
}
