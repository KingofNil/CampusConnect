"use client";

import { RotateCcw, Search } from "lucide-react";
import { useMemo, useState } from "react";
import OffreCard from "@/components/OffreCard";
import { offresDemo, type Contrat } from "@/lib/demo-data";

const contrats: Contrat[] = ["Stage", "Alternance"];

// Ignore les accents et la casse : « developpeur » trouve « Développeur·se »
function normaliser(texte: string) {
  return texte
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

export default function DemoOffres() {
  const [recherche, setRecherche] = useState("");
  const [contratsChoisis, setContratsChoisis] = useState<Contrat[]>([]);
  const [ouvertesSeulement, setOuvertesSeulement] = useState(false);
  const [selection, setSelection] = useState<number[]>([]);

  const resultats = useMemo(() => {
    const terme = normaliser(recherche.trim());
    return offresDemo.filter((o) => {
      const texte = normaliser(`${o.titre} ${o.entreprise} ${o.ville}`);
      if (terme && !texte.includes(terme)) return false;
      if (contratsChoisis.length && !contratsChoisis.includes(o.contrat))
        return false;
      if (ouvertesSeulement && o.statut !== "ouverte") return false;
      return true;
    });
  }, [recherche, contratsChoisis, ouvertesSeulement]);

  const filtresActifs =
    recherche !== "" || contratsChoisis.length > 0 || ouvertesSeulement;

  function basculerContrat(c: Contrat) {
    setContratsChoisis((liste) =>
      liste.includes(c) ? liste.filter((x) => x !== c) : [...liste, c],
    );
  }

  function basculerSelection(id: number) {
    setSelection((liste) =>
      liste.includes(id) ? liste.filter((x) => x !== id) : [...liste, id],
    );
  }

  function reinitialiser() {
    setRecherche("");
    setContratsChoisis([]);
    setOuvertesSeulement(false);
  }

  return (
    <div className="space-y-6">
      {/* Barre de recherche */}
      <form
        role="search"
        onSubmit={(e) => e.preventDefault()}
        className="flex items-center gap-3 rounded-lg border border-line bg-surface p-2 pl-4 shadow-search"
      >
        <Search size={20} className="shrink-0 text-ink-muted" aria-hidden />
        <label htmlFor="recherche" className="sr-only">
          Rechercher une offre
        </label>
        <input
          id="recherche"
          type="search"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          placeholder="Métier, entreprise ou ville"
          className="min-h-11 flex-1 bg-transparent text-body text-ink outline-none placeholder:text-ink-placeholder"
        />
        <button
          type="submit"
          className="min-h-11 rounded-md bg-plum px-5 font-semibold text-surface hover:bg-plum-strong"
        >
          Rechercher
        </button>
      </form>

      <div className="grid gap-6 lg:grid-cols-[1fr_250px]">
        {/* Résultats */}
        <div>
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h3 className="font-display text-h3 font-bold text-ink" aria-live="polite">
              {resultats.length} offre{resultats.length > 1 ? "s" : ""}
            </h3>
            <p className="text-caption font-medium text-ink-muted">
              {selection.length} dans ma sélection
            </p>
          </div>

          {resultats.length > 0 ? (
            <div className="space-y-3">
              {resultats.map((o) => (
                <OffreCard
                  key={o.id}
                  offre={o}
                  enregistree={selection.includes(o.id)}
                  onToggle={() => basculerSelection(o.id)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-line-strong bg-surface p-10 text-center">
              <p className="text-title font-semibold text-ink">
                Aucune offre trouvée.
              </p>
              <p className="mt-1 text-small text-ink-muted">
                Modifie ta recherche ou tes filtres.
              </p>
            </div>
          )}
        </div>

        {/* Filtres */}
        <aside
          aria-label="Filtres"
          className="h-fit rounded-lg border border-line bg-surface p-5"
        >
          <fieldset>
            <legend className="text-overline font-semibold uppercase text-ink-muted">
              Contrat
            </legend>
            <div className="mt-3 space-y-1">
              {contrats.map((c) => (
                <label
                  key={c}
                  className="flex min-h-11 cursor-pointer items-center gap-3 text-body text-ink-body"
                >
                  <input
                    type="checkbox"
                    checked={contratsChoisis.includes(c)}
                    onChange={() => basculerContrat(c)}
                    className="size-4 accent-plum"
                  />
                  {c}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-4 border-t border-line pt-4">
            <legend className="sr-only">Statut</legend>
            <p
              aria-hidden
              className="text-overline font-semibold uppercase text-ink-muted"
            >
              Statut
            </p>
            <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 text-body text-ink-body">
              <input
                type="checkbox"
                checked={ouvertesSeulement}
                onChange={(e) => setOuvertesSeulement(e.target.checked)}
                className="size-4 accent-plum"
              />
              Offres ouvertes seulement
            </label>
          </fieldset>

          <button
            type="button"
            onClick={reinitialiser}
            disabled={!filtresActifs}
            className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md text-body font-semibold text-plum hover:bg-surface-subtle disabled:cursor-not-allowed disabled:text-ink-placeholder disabled:hover:bg-transparent"
          >
            <RotateCcw size={16} aria-hidden />
            Tout réinitialiser
          </button>
        </aside>
      </div>
    </div>
  );
}
