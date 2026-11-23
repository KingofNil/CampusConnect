"use client";

import { useEffect, useMemo, useState } from "react";
import { CircleAlert, RotateCcw, Search } from "lucide-react";
import CarteOffreEtudiant from "@/components/offres/CarteOffreEtudiant";
import { messageErreur } from "@/lib/api/client";
import { listerEntreprises } from "@/lib/api/entreprises";
import { listerOffres } from "@/lib/api/offres";
import type { Entreprise } from "@/lib/entreprises";
import { statutEffectif, typesOffre, type Offre, type TypeOffre } from "@/lib/offres";
import { normaliser } from "@/lib/texte";

// Page étudiant : offres ouvertes uniquement, en lecture seule.
export default function OffresEtudiant() {
  const [offres, setOffres] = useState<Offre[] | null>(null);
  const [entreprises, setEntreprises] = useState<Map<number, Entreprise>>(new Map());
  const [erreur, setErreur] = useState<string | null>(null);
  const [recherche, setRecherche] = useState("");
  const [types, setTypes] = useState<TypeOffre[]>([]);

  useEffect(() => {
    let actif = true;
    // ?statut=ouverte : l'API ne renvoie que les offres ouvertes.
    Promise.all([listerOffres({ statut: "ouverte" }), listerEntreprises()])
      .then(([liste, ents]) => {
        if (!actif) return;
        setEntreprises(new Map(ents.map((e) => [e.id, e])));
        // Double sécurité : on écarte aussi une offre expirée que l'API aurait laissée passer.
        setOffres(liste.filter((o) => statutEffectif(o) === "ouverte"));
      })
      .catch((err) => actif && setErreur(messageErreur(err)));
    return () => {
      actif = false;
    };
  }, []);

  const resultats = useMemo(() => {
    if (!offres) return [];
    const terme = normaliser(recherche.trim());
    return offres.filter((o) => {
      if (terme && !normaliser(o.titre).includes(terme)) return false;
      if (types.length && !types.includes(o.type)) return false;
      return true;
    });
  }, [offres, recherche, types]);

  const filtresActifs = recherche !== "" || types.length > 0;

  function basculerType(t: TypeOffre) {
    setTypes((l) => (l.includes(t) ? l.filter((x) => x !== t) : [...l, t]));
  }

  function reinitialiser() {
    setRecherche("");
    setTypes([]);
  }

  return (
    <div className="space-y-6">
      <form
        role="search"
        onSubmit={(e) => e.preventDefault()}
        className="flex items-center gap-3 rounded-lg border border-line bg-surface p-2 pl-4 shadow-search"
      >
        <Search size={20} className="shrink-0 text-ink-muted" aria-hidden />
        <label htmlFor="recherche-offres" className="sr-only">
          Rechercher une offre par mot-clé dans le titre
        </label>
        <input
          id="recherche-offres"
          type="search"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          placeholder="Mot-clé dans le titre : développeur, data, design…"
          className="min-h-11 flex-1 bg-transparent text-body text-ink outline-none placeholder:text-ink-placeholder"
        />
      </form>

      {erreur && (
        <p
          role="alert"
          className="flex items-center gap-2 rounded-md bg-danger-soft px-3 py-2 text-small font-medium text-danger"
        >
          <CircleAlert size={16} aria-hidden />
          Erreur : {erreur}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_250px]">
        {/* Résultats */}
        <div>
          {offres === null && !erreur ? (
            <p className="rounded-lg border border-line bg-surface p-10 text-center text-small text-ink-muted">
              Chargement des offres…
            </p>
          ) : offres !== null ? (
            <>
              <h2
                className="mb-4 font-display text-h3 font-bold text-ink"
                aria-live="polite"
              >
                {resultats.length} offre{resultats.length > 1 ? "s" : ""} ouverte
                {resultats.length > 1 ? "s" : ""}
              </h2>
              {resultats.length > 0 ? (
                <div className="space-y-3">
                  {resultats.map((o) => (
                    <CarteOffreEtudiant
                      key={o.id}
                      offre={o}
                      entreprise={entreprises.get(o.entreprise_id)}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-line-strong bg-surface p-10 text-center">
                  <p className="text-title font-semibold text-ink">Aucune offre trouvée.</p>
                  <p className="mt-1 text-small text-ink-muted">
                    {offres.length === 0
                      ? "Aucune offre n'est ouverte pour le moment. Reviens bientôt."
                      : "Modifie ta recherche ou tes filtres."}
                  </p>
                </div>
              )}
            </>
          ) : null}
        </div>

        {/* Filtres */}
        <aside aria-label="Filtres" className="h-fit rounded-lg border border-line bg-surface p-5">
          <fieldset>
            <legend className="text-overline font-semibold uppercase text-ink-muted">
              Contrat
            </legend>
            <div className="mt-3 space-y-1">
              {typesOffre.map((t) => (
                <label
                  key={t}
                  className="flex min-h-11 cursor-pointer items-center gap-3 text-body text-ink-body"
                >
                  <input
                    type="checkbox"
                    checked={types.includes(t)}
                    onChange={() => basculerType(t)}
                    className="size-4 accent-plum"
                  />
                  {t}
                </label>
              ))}
            </div>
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
