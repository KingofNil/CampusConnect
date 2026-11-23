import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Briefcase, Building2, Users } from "lucide-react";
import CarteChoix from "@/components/CarteChoix";
import { utilisateurConnecte } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Espace école · CampusConnect",
};

// Accueil de l'espace école : entreprises, offres, et comptes pour l'admin.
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
      {/* Lit la session : derrière un Suspense (Cache Components). */}
      <Suspense fallback={null}>
        <CarteComptes />
      </Suspense>
    </div>
  );
}

async function CarteComptes() {
  const utilisateur = await utilisateurConnecte();
  if (utilisateur?.role !== "admin") return null;

  return (
    <Link
      href="/gestion/comptes"
      className="group mt-8 flex w-full max-w-4xl items-center gap-4 rounded-lg border border-line bg-surface p-5 transition hover:-translate-y-px hover:border-line-strong hover:shadow-hover"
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
          Crée, modifie ou supprime les comptes gestionnaire et admin.
        </span>
      </span>
      <span className="hidden items-center gap-2 font-semibold text-plum sm:inline-flex">
        Gérer les comptes
        <ArrowRight size={18} aria-hidden className="transition group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
