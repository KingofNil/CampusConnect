import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import SansFiche from "@/components/entreprise/SansFiche";
import ChargerOffreForm from "@/components/gestion/ChargerOffreForm";
import { entrepriseConnectee } from "@/lib/auth/entreprise";

export const metadata: Metadata = {
  title: "Proposer une offre · CampusConnect",
};

export default function PageProposerOffre() {
  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href="/entreprise"
        className="inline-flex min-h-11 items-center gap-2 text-small font-semibold text-plum hover:underline"
      >
        <ArrowLeft size={16} aria-hidden />
        Retour à mon entreprise
      </Link>
      <h1 className="mt-2 font-display text-h1 font-bold text-plum">Proposer une offre</h1>
      <div className="mt-8">
        <Suspense fallback={<Chargement />}>
          <Contenu />
        </Suspense>
      </div>
    </div>
  );
}

async function Contenu() {
  const entrepriseId = await entrepriseConnectee();
  return entrepriseId ? <ChargerOffreForm entrepriseImposee={entrepriseId} /> : <SansFiche />;
}

function Chargement() {
  return (
    <p className="rounded-lg border border-line bg-surface p-10 text-center text-small text-ink-muted">
      Chargement…
    </p>
  );
}
