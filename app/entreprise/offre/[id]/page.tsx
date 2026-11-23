import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import SansFiche from "@/components/entreprise/SansFiche";
import ChargerOffreForm from "@/components/gestion/ChargerOffreForm";
import { entrepriseConnectee } from "@/lib/auth/entreprise";

export const metadata: Metadata = {
  title: "Modifier une offre · CampusConnect",
};

export default function PageModifierOffreEntreprise({
  params,
}: PageProps<"/entreprise/offre/[id]">) {
  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href="/entreprise"
        className="inline-flex min-h-11 items-center gap-2 text-small font-semibold text-plum hover:underline"
      >
        <ArrowLeft size={16} aria-hidden />
        Retour à mon entreprise
      </Link>
      <h1 className="mt-2 font-display text-h1 font-bold text-plum">Modifier l&apos;offre</h1>
      <div className="mt-8">
        <Suspense fallback={<Chargement />}>
          <Contenu params={params} />
        </Suspense>
      </div>
    </div>
  );
}

// L'API ne renvoie que les offres de l'entreprise connectée (404 sinon).
async function Contenu({ params }: Pick<PageProps<"/entreprise/offre/[id]">, "params">) {
  const entrepriseId = await entrepriseConnectee();
  if (!entrepriseId) return <SansFiche />;
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  return <ChargerOffreForm id={id} entrepriseImposee={entrepriseId} />;
}

function Chargement() {
  return (
    <p className="rounded-lg border border-line bg-surface p-10 text-center text-small text-ink-muted">
      Chargement…
    </p>
  );
}
