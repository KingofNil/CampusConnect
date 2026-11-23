import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { CircleCheck, Pencil, Shield, UserRound } from "lucide-react";
import BoutonSupprimerCompte from "@/components/auth/BoutonSupprimerCompte";
import FormulaireCompte from "@/components/auth/FormulaireCompte";
import { exigerAdmin } from "@/lib/auth/session";
import { listerUtilisateurs } from "@/lib/auth/utilisateurs";

export const metadata: Metadata = {
  title: "Comptes · CampusConnect",
};

export default function PageComptes({ searchParams }: PageProps<"/gestion/comptes">) {
  return (
    <>
      <p className="text-overline font-semibold uppercase text-ink-muted">Administration</p>
      <h1 className="mt-2 font-display text-h1 font-bold text-plum">Comptes</h1>
      <p className="mt-2 text-body text-ink-muted">
        Crée, modifie ou supprime les comptes qui ont accès à l&apos;espace école.
      </p>
      <Suspense
        fallback={
          <p className="mt-8 rounded-lg border border-line bg-surface p-10 text-center text-small text-ink-muted">
            Chargement des comptes…
          </p>
        }
      >
        <Comptes searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Comptes({ searchParams }: Pick<PageProps<"/gestion/comptes">, "searchParams">) {
  // Un gestionnaire qui tape l'URL est renvoyé vers /gestion.
  const admin = await exigerAdmin();
  const comptes = await listerUtilisateurs();
  const { modifie } = await searchParams;
  const nomModifie = Array.isArray(modifie) ? modifie[0] : modifie;

  return (
    <>
    {nomModifie && (
      <p
        role="status"
        className="mt-6 flex items-center gap-2 rounded-md bg-success-soft px-3 py-2 text-small font-medium text-success"
      >
        <CircleCheck size={16} aria-hidden />
        Le compte de {nomModifie} a été modifié.
      </p>
    )}
    <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
      <section aria-labelledby="titre-comptes">
        <h2 id="titre-comptes" className="mb-4 font-display text-h3 font-bold text-ink">
          {comptes.length} compte{comptes.length > 1 ? "s" : ""}
        </h2>
        <ul className="space-y-3">
          {comptes.map((c) => (
            <li
              key={c.id}
              className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-3">
                <div
                  aria-hidden
                  className="flex size-11 shrink-0 items-center justify-center rounded-md bg-plum-soft text-plum"
                >
                  {c.role === "admin" ? <Shield size={20} /> : <UserRound size={20} />}
                </div>
                <div className="min-w-0">
                  <h3 className="text-title font-semibold text-ink">
                    {c.nom}
                    {c.id === admin.id && (
                      <span className="ml-2 text-caption font-medium text-ink-muted">(toi)</span>
                    )}
                  </h3>
                  <p className="mt-0.5 truncate text-caption font-medium text-ink-muted">
                    {c.email} · {c.role === "admin" ? "Admin" : "Gestionnaire"} · créé le{" "}
                    {c.createdAt.toLocaleDateString("fr-FR", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap items-start gap-2">
                <Link
                  href={`/gestion/comptes/${c.id}`}
                  aria-label={`Modifier le compte de ${c.nom}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line-strong px-4 text-small font-semibold text-plum hover:bg-surface-subtle"
                >
                  <Pencil size={16} aria-hidden />
                  Modifier
                </Link>
                {c.id !== admin.id && <BoutonSupprimerCompte id={c.id} nom={c.nom} />}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="titre-nouveau-compte"
        className="h-fit rounded-lg border border-line bg-surface p-5"
      >
        <h2 id="titre-nouveau-compte" className="font-display text-h3 font-bold text-ink">
          Nouveau compte
        </h2>
        <div className="mt-4">
          <FormulaireCompte />
        </div>
      </section>
    </div>
    </>
  );
}
