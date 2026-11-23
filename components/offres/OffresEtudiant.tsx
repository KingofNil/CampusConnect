"use client";

import { useEffect, useMemo, useState } from "react";
import { Bookmark, CircleAlert, RotateCcw, Search } from "lucide-react";
import CarteOffreEtudiant from "@/components/offres/CarteOffreEtudiant";
import { ApiError, messageErreur } from "@/lib/api/client";
import { listerEntreprises } from "@/lib/api/entreprises";
import { ajouterFavori, listerFavoris, retirerFavori } from "@/lib/api/favoris";
import { listerOffres } from "@/lib/api/offres";
import type { Entreprise } from "@/lib/entreprises";
import { statutEffectif, typesOffre, type Offre, type TypeOffre } from "@/lib/offres";
import { normaliser } from "@/lib/texte";

// Espace étudiant : offres validées par l'école, recherche, filtres et favoris.
// Les favoris ne sont proposés qu'aux comptes étudiant.
export default function OffresEtudiant() {
  const [offres, setOffres] = useState<Offre[] | null>(null);
  const [entreprises, setEntreprises] = useState<Map<number, Entreprise>>(new Map());
  // null : le compte connecté n'est pas étudiant (pas de favoris).
  const [favoris, setFavoris] = useState<Set<number> | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [recherche, setRecherche] = useState("");
  const [types, setTypes] = useState<TypeOffre[]>([]);
  const [favorisSeulement, setFavorisSeulement] = useState(false);

  useEffect(() => {
    let actif = true;
    const favorisOuNull = listerFavoris().catch((err) =>
      err instanceof ApiError && err.status === 403 ? null : Promise.reject(err),
    );
    Promise.all([listerOffres(), listerEntreprises(), favorisOuNull])
      .then(([liste, ents, favs]) => {
        if (!actif) return;
        setEntreprises(new Map(ents.map((e) => [e.id, e])));
        // L'API ne renvoie que les offres validées à un étudiant ; on refiltre par sécurité
        // (un compte école qui consulte cette page reçoit toutes les offres).
        setOffres(liste.filter((o) => o.validation === "validee"));
        setFavoris(favs ? new Set(favs) : null);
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
      // Vue « favoris » : on garde aussi les offres clôturées, signalées comme telles.
      if (favorisSeulement) {
        if (!favoris?.has(o.id)) return false;
      } else if (statutEffectif(o) !== "ouverte") return false;
      const e = entreprises.get(o.entrepriseId);
      const texte = `${o.titre} ${e?.nom ?? ""} ${e?.ville ?? ""} ${o.description ?? ""}`;
      if (terme && !normaliser(texte).includes(terme)) return false;
      if (types.length && !types.includes(o.type)) return false;
      return true;
    });
  }, [offres, entreprises, recherche, types, favorisSeulement, favoris]);

  const filtresActifs = recherche !== "" || types.length > 0 || favorisSeulement;

  function basculerType(t: TypeOffre) {
    setTypes((l) => (l.includes(t) ? l.filter((x) => x !== t) : [...l, t]));
  }

  function reinitialiser() {
    setRecherche("");
    setTypes([]);
    setFavorisSeulement(false);
  }

  // Mise à jour immédiate, annulée si l'API refuse.
  async function basculerFavori(offre: Offre) {
    if (!favoris) return;
    const etait = favoris.has(offre.id);
    const appliquer = (present: boolean) =>
      setFavoris((f) => {
        const n = new Set(f);
        if (present) n.add(offre.id);
        else n.delete(offre.id);
        return n;
      });
    appliquer(!etait);
    setErreur(null);
    try {
      if (etait) await retirerFavori(offre.id);
      else await ajouterFavori(offre.id);
    } catch (err) {
      appliquer(etait);
      setErreur(messageErreur(err));
    }
  }

  const nbFavoris = favoris?.size ?? 0;

  return (
    <div className="space-y-6">
      <form
        role="search"
        onSubmit={(e) => e.preventDefault()}
        className="flex items-center gap-3 rounded-lg border border-line bg-surface p-2 pl-4 shadow-search"
      >
        <Search size={20} className="shrink-0 text-ink-muted" aria-hidden />
        <label htmlFor="recherche-offres" className="sr-only">
          Rechercher une offre
        </label>
        <input
          id="recherche-offres"
          type="search"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          placeholder="Métier, entreprise, ville ou mot-clé"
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
        <div className="min-w-0">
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
                {favorisSeulement
                  ? `${resultats.length} offre${resultats.length > 1 ? "s" : ""} en favori`
                  : `${resultats.length} offre${resultats.length > 1 ? "s" : ""} ouverte${
                      resultats.length > 1 ? "s" : ""
                    }`}
              </h2>
              {resultats.length > 0 ? (
                <div className="space-y-3">
                  {resultats.map((o) => (
                    <CarteOffreEtudiant
                      key={o.id}
                      offre={o}
                      entreprise={entreprises.get(o.entrepriseId)}
                      favori={favoris ? favoris.has(o.id) : undefined}
                      onFavori={favoris ? () => basculerFavori(o) : undefined}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-line-strong bg-surface p-10 text-center">
                  <p className="text-title font-semibold text-ink">
                    {favorisSeulement && nbFavoris === 0
                      ? "Aucune offre en favori."
                      : "Aucune offre trouvée."}
                  </p>
                  <p className="mt-1 text-small text-ink-muted">
                    {favorisSeulement && nbFavoris === 0
                      ? "Clique sur le marque-page d'une offre pour la garder ici."
                      : offres.length === 0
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
          {favoris && (
            <fieldset className="mb-4 border-b border-line pb-4">
              <legend className="text-overline font-semibold uppercase text-ink-muted">
                Ma sélection
              </legend>
              <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 text-body text-ink-body">
                <input
                  type="checkbox"
                  checked={favorisSeulement}
                  onChange={(e) => setFavorisSeulement(e.target.checked)}
                  className="size-4 accent-plum"
                />
                <Bookmark size={16} aria-hidden className="text-coral" />
                Mes favoris ({nbFavoris})
              </label>
            </fieldset>
          )}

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
