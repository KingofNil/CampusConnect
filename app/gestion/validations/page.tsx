import type { Metadata } from "next";
import ListeValidations from "@/components/gestion/ListeValidations";

export const metadata: Metadata = {
  title: "Validations · CampusConnect",
};

export default function PageValidations() {
  return (
    <>
      <p className="text-overline font-semibold uppercase text-ink-muted">Gestion</p>
      <h1 className="mt-2 font-display text-h1 font-bold text-plum">Validations</h1>
      <p className="mt-2 text-body text-ink-muted">
        Les offres et les modifications de fiche proposées par les entreprises. Rien n&apos;est
        publié avant ta validation ; un refus est expliqué à l&apos;entreprise.
      </p>
      <div className="mt-8">
        <ListeValidations />
      </div>
    </>
  );
}
