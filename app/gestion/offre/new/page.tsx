import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ChargerOffreForm from "@/components/gestion/ChargerOffreForm";

export const metadata: Metadata = {
  title: "Ajouter une offre · CampusConnect",
};

export default function PageNouvelleOffre() {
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
        <ChargerOffreForm />
      </div>
    </div>
  );
}
