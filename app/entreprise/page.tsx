import type { Metadata } from "next";
import { Suspense } from "react";
import FicheEntreprise from "@/components/entreprise/FicheEntreprise";
import SansFiche from "@/components/entreprise/SansFiche";
import ListeOffres from "@/components/gestion/ListeOffres";
import { entrepriseConnectee } from "@/lib/auth/entreprise";

export const metadata: Metadata = {
  title: "Mon entreprise · CampusConnect",
};

// Espace entreprise : sa fiche + ses offres. Chaque changement est validé par l'école.
export default function PageEspaceEntreprise() {
  return (
    <>
      <p className="text-overline font-semibold uppercase text-ink-muted">Espace entreprise</p>
      <h1 className="mt-2 font-display text-h1 font-bold text-plum">Mon entreprise</h1>
      <p className="mt-2 text-body text-ink-muted">
        Tiens ta fiche à jour et propose tes offres : l&apos;école les valide avant
        publication.
      </p>
      <div className="mt-8">
        <Suspense fallback={<Chargement />}>
          <Contenu />
        </Suspense>
      </div>
    </>
  );
}

async function Contenu() {
  const entrepriseId = await entrepriseConnectee();
  if (!entrepriseId) return <SansFiche />;
  return (
    <div className="space-y-10">
      <FicheEntreprise entrepriseId={entrepriseId} />
      <section aria-labelledby="titre-mes-offres">
        <h2 id="titre-mes-offres" className="mb-4 font-display text-h2 font-bold text-ink">
          Mes offres
        </h2>
        <ListeOffres espace="entreprise" />
      </section>
    </div>
  );
}

function Chargement() {
  return (
    <p className="rounded-lg border border-line bg-surface p-10 text-center text-small text-ink-muted">
      Chargement…
    </p>
  );
}
