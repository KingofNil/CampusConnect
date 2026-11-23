import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Building2, Plus, Users } from "lucide-react";
import TableauDeBord from "@/components/gestion/TableauDeBord";
import { utilisateurConnecte } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Espace école · CampusConnect",
};

// Accueil de l'espace école : tableau de bord + raccourcis.
export default function PageGestion() {
  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-overline font-semibold uppercase text-ink-muted">Espace école</p>
          <h1 className="mt-2 font-display text-h1 font-bold text-plum">
            {/* Lit la session : derrière un Suspense (Cache Components). */}
            <Suspense fallback="Bonjour">
              <Salutation />
            </Suspense>
          </h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/gestion/entreprise/new"
            className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line-strong bg-surface px-5 font-semibold text-plum hover:bg-surface-subtle"
          >
            <Building2 size={18} aria-hidden />
            Ajouter une entreprise
          </Link>
          <Link
            href="/gestion/offre/new"
            className="inline-flex min-h-11 items-center gap-2 rounded-md bg-plum px-5 font-semibold text-surface hover:bg-plum-strong"
          >
            <Plus size={18} aria-hidden />
            Ajouter une offre
          </Link>
        </div>
      </div>

      <div className="mt-8">
        <TableauDeBord />
      </div>

      <Suspense fallback={null}>
        <CarteComptes />
      </Suspense>
    </>
  );
}

async function Salutation() {
  const utilisateur = await utilisateurConnecte();
  const prenom = utilisateur?.prenom ?? utilisateur?.nom;
  return prenom ? `Bonjour, ${prenom}` : "Bonjour";
}

async function CarteComptes() {
  const utilisateur = await utilisateurConnecte();
  if (utilisateur?.role !== "admin") return null;

  return (
    <Link
      href="/gestion/comptes"
      className="group mt-6 flex w-full items-center gap-4 rounded-lg border border-line bg-surface p-5 transition hover:-translate-y-px hover:border-line-strong hover:shadow-hover"
    >
      <span
        aria-hidden
        className="flex size-12 shrink-0 items-center justify-center rounded-md bg-plum-soft text-plum"
      >
        <Users size={22} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-title font-semibold text-ink">Comptes</span>
        <span className="block text-small text-ink-muted">
          Étudiants, entreprises, école et admins : crée, modifie ou supprime les comptes.
        </span>
      </span>
      <span className="hidden items-center gap-2 font-semibold text-plum sm:inline-flex">
        Gérer les comptes
        <ArrowRight size={18} aria-hidden className="transition group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
