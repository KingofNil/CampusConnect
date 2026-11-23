import type { Metadata } from "next";
import OffresEtudiant from "@/components/offres/OffresEtudiant";

export const metadata: Metadata = {
  title: "Offres de stage et d'alternance · CampusConnect",
};

export default function PageOffres() {
  return (
    <>
      <h1 className="font-display text-h1 font-bold text-plum">
        Trouve ton stage ou ton alternance
      </h1>
      <p className="mt-2 text-body text-ink-muted">
        Les offres des entreprises partenaires de l&apos;école, validées par l&apos;école.
      </p>
      <div className="mt-8">
        <OffresEtudiant />
      </div>
    </>
  );
}
