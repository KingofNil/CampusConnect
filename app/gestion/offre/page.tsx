import type { Metadata } from "next";
import ListeOffres from "@/components/gestion/ListeOffres";

export const metadata: Metadata = {
  title: "Offres · CampusConnect",
};

export default function PageOffres() {
  return (
    <>
      <p className="text-overline font-semibold uppercase text-ink-muted">Gestion</p>
      <h1 className="mt-2 font-display text-h1 font-bold text-plum">Offres</h1>
      <p className="mt-2 text-body text-ink-muted">
        Crée, modifie, clôture ou supprime les offres des entreprises partenaires. Une offre
        dont la date limite est passée est clôturée automatiquement.
      </p>
      <div className="mt-8">
        <ListeOffres />
      </div>
    </>
  );
}
