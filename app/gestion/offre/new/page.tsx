import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import ChargerOffreForm from "@/components/gestion/ChargerOffreForm";

export const metadata: Metadata = {
  title: "Ajouter une offre · CampusConnect",
};

export default function PageNouvelleOffre({ searchParams }: PageProps<"/gestion/offre/new">) {
  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href="/gestion/offre"
        className="inline-flex min-h-11 items-center gap-2 text-small font-semibold text-plum hover:underline"
      >
        <ArrowLeft size={16} aria-hidden />
        Retour aux offres
      </Link>
      <h1 className="mt-2 font-display text-h1 font-bold text-plum">Ajouter une offre</h1>
      <div className="mt-8">
        {/* searchParams est lu à la requête : derrière un Suspense (Cache Components). */}
        <Suspense fallback={<Chargement />}>
          <Formulaire searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

// ?entrepriseId=3 présélectionne l'entreprise dans le formulaire.
async function Formulaire({ searchParams }: Pick<PageProps<"/gestion/offre/new">, "searchParams">) {
  const { entrepriseId } = await searchParams;
  const id = Number(Array.isArray(entrepriseId) ? entrepriseId[0] : entrepriseId);
  return <ChargerOffreForm entrepriseIdInitial={Number.isInteger(id) && id > 0 ? id : undefined} />;
}

function Chargement() {
  return (
    <p className="rounded-lg border border-line bg-surface p-10 text-center text-small text-ink-muted">
      Chargement…
    </p>
  );
}
