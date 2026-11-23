import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import EntrepriseForm from "@/components/gestion/EntrepriseForm";

export const metadata: Metadata = {
  title: "Ajouter une entreprise · CampusConnect",
};

export default function PageNouvelleEntreprise() {
  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href="/gestion/entreprise"
        className="inline-flex min-h-11 items-center gap-2 text-small font-semibold text-plum hover:underline"
      >
        <ArrowLeft size={16} aria-hidden />
        Retour aux entreprises
      </Link>
      <h1 className="mt-2 font-display text-h1 font-bold text-plum">
        Ajouter une entreprise
      </h1>
      <div className="mt-8">
        <EntrepriseForm />
      </div>
    </div>
  );
}
