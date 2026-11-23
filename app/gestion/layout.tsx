import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { LogOut, Shield } from "lucide-react";
import { seDeconnecter } from "@/app/gestion/actions";
import { exigerConnexion } from "@/lib/auth/session";
import logo from "@/public/logo/logo_campus_connect.png";

// Espace école : réservé aux comptes connectés (voir proxy.ts et lib/auth).
export default function GestionLayout({ children }: LayoutProps<"/gestion">) {
  return (
    <>
      <header className="sticky top-0 z-10 border-b border-line bg-surface">
        <nav className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-8 py-3">
          <Link href="/gestion" aria-label="CampusConnect, espace école">
            <Image src={logo} alt="CampusConnect" priority className="h-[42px] w-auto" />
          </Link>
          <ul className="flex flex-wrap items-center gap-2 text-body font-semibold text-ink-body">
            <li>
              <Link href="/gestion/entreprise" className="rounded-md px-3 py-2 hover:bg-surface-subtle">
                Entreprises
              </Link>
            </li>
            <li>
              <Link href="/gestion/offre" className="rounded-md px-3 py-2 hover:bg-surface-subtle">
                Offres
              </Link>
            </li>
            {/* La session est lue à la requête : derrière un Suspense (Cache Components). */}
            <Suspense fallback={null}>
              <MenuUtilisateur />
            </Suspense>
          </ul>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-8 pt-12 pb-18">
        {children}
      </main>
    </>
  );
}

async function MenuUtilisateur() {
  // Redirige vers /connexion si la session est invalide ou le compte supprimé.
  const utilisateur = await exigerConnexion();

  return (
    <>
      {utilisateur.role === "admin" && (
        <li>
          <Link href="/gestion/comptes" className="rounded-md px-3 py-2 hover:bg-surface-subtle">
            Comptes
          </Link>
        </li>
      )}
      <li className="flex items-center gap-2 sm:ml-2 sm:border-l sm:border-line sm:pl-4">
        <span className="hidden text-small font-medium text-ink-muted md:inline">
          {utilisateur.nom}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-plum-soft px-3 py-1 text-caption font-medium text-plum">
          {utilisateur.role === "admin" && <Shield size={12} aria-hidden />}
          {utilisateur.role === "admin" ? "Admin" : "Gestionnaire"}
        </span>
        <form action={seDeconnecter}>
          <button
            type="submit"
            className="inline-flex min-h-11 items-center gap-2 rounded-md px-3 text-small font-semibold text-plum hover:bg-surface-subtle"
          >
            <LogOut size={16} aria-hidden />
            Déconnexion
          </button>
        </form>
      </li>
    </>
  );
}
