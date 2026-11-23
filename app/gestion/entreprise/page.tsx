import type { Metadata } from "next";
import ListeEntreprises from "@/components/gestion/ListeEntreprises";

export const metadata: Metadata = {
  title: "Entreprises partenaires · CampusConnect",
};

export default function PageEntreprises() {
  return (
    <>
      <p className="text-overline font-semibold uppercase text-ink-muted">Gestion</p>
      <h1 className="mt-2 font-display text-h1 font-bold text-plum">
        Entreprises partenaires
      </h1>
      <p className="mt-2 text-body text-ink-muted">
        Crée, modifie ou supprime les fiches des entreprises partenaires.
      </p>
      <div className="mt-8">
        <ListeEntreprises />
      </div>
    </>
  );
}
