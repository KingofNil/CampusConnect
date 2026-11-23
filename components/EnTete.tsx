import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { LogOut } from "lucide-react";
import { seDeconnecter } from "@/app/connexion/actions";
import { exigerRole } from "@/lib/auth/session";
import { nomComplet } from "@/lib/auth/utilisateurs";
import { libellesRole, type Role } from "@/lib/roles";
import logo from "@/public/logo/logo_campus_connect.png";

type Lien = { href: string; libelle: string; admin?: boolean };

// En-tête des espaces connectés : liens de l'espace + compte connecté + déconnexion.
// « roles » : rôles autorisés dans l'espace. Un autre compte est renvoyé vers le sien.
export default function EnTete({
  accueil,
  libelleAccueil,
  liens,
  roles,
}: {
  accueil: string;
  libelleAccueil: string;
  liens: Lien[];
  roles: Role[];
}) {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-surface">
      <nav className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-8 py-3">
        <Link href={accueil} aria-label={`CampusConnect, ${libelleAccueil}`}>
          <Image src={logo} alt="CampusConnect" priority className="h-[42px] w-auto" />
        </Link>
        <ul className="flex flex-wrap items-center gap-2 text-body font-semibold text-ink-body">
          {liens
            .filter((l) => !l.admin)
            .map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="rounded-md px-3 py-2 hover:bg-surface-subtle">
                  {l.libelle}
                </Link>
              </li>
            ))}
          {/* La session est lue à la requête : derrière un Suspense (Cache Components). */}
          <Suspense fallback={null}>
            <MenuUtilisateur roles={roles} liensAdmin={liens.filter((l) => l.admin)} />
          </Suspense>
        </ul>
      </nav>
    </header>
  );
}

async function MenuUtilisateur({ roles, liensAdmin }: { roles: Role[]; liensAdmin: Lien[] }) {
  // Redirige si la session est invalide, le compte supprimé ou le rôle pas autorisé ici.
  const utilisateur = await exigerRole(...roles);

  return (
    <>
      {utilisateur.role === "admin" &&
        liensAdmin.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="rounded-md px-3 py-2 hover:bg-surface-subtle">
              {l.libelle}
            </Link>
          </li>
        ))}
      <li className="flex items-center gap-2 sm:ml-2 sm:border-l sm:border-line sm:pl-4">
        <span className="hidden text-small font-medium text-ink-muted md:inline">
          {nomComplet(utilisateur)}
        </span>
        <span className="inline-flex items-center rounded-full bg-plum-soft px-3 py-1 text-caption font-medium text-plum">
          {libellesRole[utilisateur.role]}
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
