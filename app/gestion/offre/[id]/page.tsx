import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import ChargerOffreForm from "@/components/gestion/ChargerOffreForm";

export const metadata: Metadata = {
  title: "Modifier une offre · CampusConnect",
};

export default function PageModifierOffre({ params }: PageProps<"/gestion/offre/[id]">) {
  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href="/gestion/offre"
        className="inline-flex min-h-11 items-center gap-2 text-small font-semibold text-plum hover:underline"
      >
        <ArrowLeft size={16} aria-hidden />
        Retour aux offres
      </Link>
      <h1 className="mt-2 font-display text-h1 font-bold text-plum">Modifier l&apos;offre</h1>
      <div className="mt-8">
        <Suspense fallback={<Chargement />}>
          <Formulaire params={params} />
        </Suspense>
      </div>
    </div>
  );
}

async function Formulaire({ params }: Pick<PageProps<"/gestion/offre/[id]">, "params">) {
  const { id } = await params;
  const numero = Number(id);
  if (!Number.isInteger(numero) || numero <= 0) notFound();
  return <ChargerOffreForm id={numero} />;
}

function Chargement() {
  return (
    <p className="rounded-lg border border-line bg-surface p-10 text-center text-small text-ink-muted">
      Chargement…
    </p>
  );
}
