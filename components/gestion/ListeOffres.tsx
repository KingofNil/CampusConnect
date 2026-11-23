"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CircleAlert,
  CircleCheck,
  Clock,
  Pencil,
  Plus,
  Search,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import DialogueConfirmation from "@/components/gestion/DialogueConfirmation";
import BadgeContrat from "@/components/BadgeContrat";
import BadgeValidation from "@/components/BadgeValidation";
import LogoEntreprise from "@/components/LogoEntreprise";
import { messageErreur } from "@/lib/api/client";
import { listerEntreprises } from "@/lib/api/entreprises";
import { changerStatutOffre, listerOffres, supprimerOffre } from "@/lib/api/offres";
import type { Entreprise } from "@/lib/entreprises";
import { effacerFlash, lireFlash } from "@/lib/flash";
import {
  estExpiree,
  formaterDate,
  joursRestants,
  statutEffectif,
  typesOffre,
  type Offre,
  type StatutOffre,
  type TypeOffre,
} from "@/lib/offres";
import { normaliser } from "@/lib/texte";

type FiltreStatut = "toutes" | StatutOffre;

type Props = {
  // École : toutes les offres ; entreprise : seulement les siennes (l'API filtre).
  espace?: "ecole" | "entreprise";
};

export default function ListeOffres({ espace = "ecole" }: Props) {
  const base = espace === "ecole" ? "/gestion/offre" : "/entreprise/offre";
  const [offres, setOffres] = useState<Offre[] | null>(null);
  const [entreprises, setEntreprises] = useState<Map<number, Entreprise>>(new Map());
  const [erreur, setErreur] = useState<string | null>(null);
  const [succes, setSucces] = useState<string | null>(lireFlash);
  const [recherche, setRecherche] = useState("");
  const [filtreType, setFiltreType] = useState<TypeOffre | "tous">("tous");
  const [filtreStatut, setFiltreStatut] = useState<FiltreStatut>("toutes");
  const [enCours, setEnCours] = useState<number[]>([]); // offres dont le statut change
  const [aSupprimer, setASupprimer] = useState<Offre | null>(null);
  const [suppression, setSuppression] = useState(false);

  useEffect(() => {
    let actif = true;
    effacerFlash(); // le message du formulaire est affiché une seule fois
    Promise.all([listerOffres(), listerEntreprises()])
      .then(([liste, ents]) => {
        if (!actif) return;
        setEntreprises(new Map(ents.map((e) => [e.id, e])));
        setOffres(liste);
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
      const nomEntreprise = entreprises.get(o.entrepriseId)?.nom ?? "";
      if (terme && !normaliser(`${o.titre} ${nomEntreprise}`).includes(terme)) return false;
      if (filtreType !== "tous" && o.type !== filtreType) return false;
      if (filtreStatut !== "toutes" && statutEffectif(o) !== filtreStatut) return false;
      return true;
    });
  }, [offres, entreprises, recherche, filtreType, filtreStatut]);

  async function basculerStatut(offre: Offre) {
    const nouveau: StatutOffre = statutEffectif(offre) === "ouverte" ? "clôturée" : "ouverte";
    const remplacer = (statut: StatutOffre) =>
      setOffres((liste) => liste?.map((o) => (o.id === offre.id ? { ...o, statut } : o)) ?? null);

    setErreur(null);
    setSucces(null);
    setEnCours((l) => [...l, offre.id]);
    remplacer(nouveau); // mise à jour immédiate, annulée si l'API refuse
    try {
      await changerStatutOffre(offre.id, nouveau);
      setSucces(`« ${offre.titre} » est maintenant ${nouveau}.`);
    } catch (err) {
      remplacer(offre.statut);
      setErreur(messageErreur(err));
    } finally {
      setEnCours((l) => l.filter((id) => id !== offre.id));
    }
  }

  async function confirmerSuppression() {
    if (!aSupprimer) return;
    setSuppression(true);
    setErreur(null);
    setSucces(null);
    try {
      await supprimerOffre(aSupprimer.id);
      setOffres((liste) => liste?.filter((o) => o.id !== aSupprimer.id) ?? null);
      setSucces(`« ${aSupprimer.titre} » a été supprimée.`);
    } catch (err) {
      setErreur(messageErreur(err));
    } finally {
      setSuppression(false);
      setASupprimer(null);
    }
  }

  const choix = (actif: boolean) =>
    `min-h-11 rounded-md px-4 text-small font-semibold ${
      actif ? "bg-plum-soft text-plum" : "text-ink-body hover:bg-surface-subtle"
    }`;

  return (
    <div className="space-y-6">
      {/* Recherche + ajout */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <form
          role="search"
          onSubmit={(e) => e.preventDefault()}
          className="flex flex-1 items-center gap-3 rounded-lg border border-line bg-surface p-2 pl-4 shadow-search"
        >
          <Search size={20} className="shrink-0 text-ink-muted" aria-hidden />
          <label htmlFor="recherche-offre" className="sr-only">
            Rechercher une offre
          </label>
          <input
            id="recherche-offre"
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Titre ou entreprise"
            className="min-h-11 flex-1 bg-transparent text-body text-ink outline-none placeholder:text-ink-placeholder"
          />
        </form>
        <Link
          href={`${base}/new`}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-plum px-5 font-semibold text-surface hover:bg-plum-strong"
        >
          <Plus size={18} aria-hidden />
          {espace === "ecole" ? "Ajouter une offre" : "Proposer une offre"}
        </Link>
      </div>

      {/* Filtres */}
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <div role="group" aria-label="Filtrer par type" className="flex flex-wrap gap-1">
          {(["tous", ...typesOffre] as const).map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={filtreType === t}
              onClick={() => setFiltreType(t)}
              className={choix(filtreType === t)}
            >
              {t === "tous" ? "Tous les types" : t}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Filtrer par statut" className="flex flex-wrap gap-1">
          {(["toutes", "ouverte", "clôturée"] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={filtreStatut === s}
              onClick={() => setFiltreStatut(s)}
              className={choix(filtreStatut === s)}
            >
              {s === "toutes" ? "Tous les statuts" : s === "ouverte" ? "Ouvertes" : "Clôturées"}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div aria-live="polite">
        {succes && (
          <p className="flex items-center gap-2 rounded-md bg-success-soft px-3 py-2 text-small font-medium text-success">
            <CircleCheck size={16} aria-hidden />
            {succes}
          </p>
        )}
      </div>
      {erreur && (
        <p
          role="alert"
          className="flex items-center gap-2 rounded-md bg-danger-soft px-3 py-2 text-small font-medium text-danger"
        >
          <CircleAlert size={16} aria-hidden />
          Erreur : {erreur}
        </p>
      )}

      {/* Liste */}
      {offres === null && !erreur ? (
        <p className="rounded-lg border border-line bg-surface p-10 text-center text-small text-ink-muted">
          Chargement des offres…
        </p>
      ) : offres !== null ? (
        <section aria-labelledby="titre-liste-offres">
          <h2
            id="titre-liste-offres"
            className="mb-4 font-display text-h3 font-bold text-ink"
            aria-live="polite"
          >
            {resultats.length} offre{resultats.length > 1 ? "s" : ""}
          </h2>

          {resultats.length > 0 ? (
            <ul className="space-y-3">
              {resultats.map((o) => (
                <LigneOffre
                  key={o.id}
                  offre={o}
                  entreprise={entreprises.get(o.entrepriseId)}
                  enCours={enCours.includes(o.id)}
                  onBasculer={() => basculerStatut(o)}
                  onSupprimer={() => setASupprimer(o)}
                  base={base}
                />
              ))}
            </ul>
          ) : (
            <div className="rounded-lg border border-dashed border-line-strong bg-surface p-10 text-center">
              <p className="text-title font-semibold text-ink">Aucune offre trouvée.</p>
              <p className="mt-1 text-small text-ink-muted">
                {offres.length === 0
                  ? "Ajoute la première offre."
                  : "Modifie ta recherche ou tes filtres."}
              </p>
            </div>
          )}
        </section>
      ) : null}

      <DialogueConfirmation
        ouvert={aSupprimer !== null}
        titre="Supprimer cette offre ?"
        libelleConfirmer="Supprimer l'offre"
        enCours={suppression}
        onConfirmer={confirmerSuppression}
        onFermer={() => !suppression && setASupprimer(null)}
      >
        <p>L&apos;offre « {aSupprimer?.titre} » sera définitivement supprimée.</p>
      </DialogueConfirmation>
    </div>
  );
}

function LigneOffre({
  offre,
  entreprise,
  enCours,
  onBasculer,
  onSupprimer,
  base,
}: {
  offre: Offre;
  entreprise?: Entreprise;
  enCours: boolean;
  onBasculer: () => void;
  onSupprimer: () => void;
  base: string;
}) {
  const statut = statutEffectif(offre);
  const ouverte = statut === "ouverte";
  const expiree = estExpiree(offre);
  const jours = joursRestants(offre);
  const bientot = ouverte && jours !== null && jours <= 7;

  return (
    <li className="rounded-lg border border-line bg-surface p-5 transition hover:border-line-strong hover:shadow-hover">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <LogoEntreprise entreprise={entreprise} />
          <div className="min-w-0">
            <h3 className="text-title font-semibold text-ink">{offre.titre}</h3>
            <p className="mt-0.5 text-caption font-medium text-ink-muted">
              {entreprise
                ? [entreprise.nom, entreprise.ville].filter(Boolean).join(" · ")
                : "Entreprise inconnue"}
            </p>
            {offre.description && (
              <p className="mt-2 line-clamp-2 text-small text-ink-muted">{offre.description}</p>
            )}
            <ul className="mt-3 flex flex-wrap gap-2 text-caption font-medium">
              {offre.validation !== "validee" && (
                <li>
                  <BadgeValidation statut={offre.validation} />
                </li>
              )}
              <li>
                <BadgeContrat contrat={offre.type} />
              </li>
              <li className="inline-flex items-center gap-1 rounded-sm bg-surface-subtle px-2.5 py-1 text-ink-body">
                <CalendarDays size={14} aria-hidden />
                {offre.dateLimite === null
                  ? "Sans date limite"
                  : `Jusqu'au ${formaterDate(offre.dateLimite)}`}
              </li>
              {bientot && (
                <li className="inline-flex items-center gap-1 rounded-sm bg-warning-soft px-2.5 py-1 text-warning">
                  <TriangleAlert size={14} aria-hidden />
                  {jours === 0 ? "Se clôture ce soir" : `Se clôture dans ${jours} j`}
                </li>
              )}
              {expiree && (
                <li className="rounded-sm bg-surface-subtle px-2.5 py-1 text-ink-muted">
                  Date limite passée
                </li>
              )}
            </ul>
            {offre.validation === "refusee" && offre.motifRefus && (
              <p className="mt-2 rounded-md bg-danger-soft px-3 py-2 text-small text-danger">
                Motif du refus : {offre.motifRefus}
              </p>
            )}
            {offre.demande?.etat === "en_attente" && (
              <p className="mt-2 flex items-center gap-2 rounded-md bg-warning-soft px-3 py-2 text-small font-medium text-warning">
                <Clock size={16} aria-hidden className="shrink-0" />
                Modification envoyée le {formaterDate(offre.demande.createdAt)}, en attente de
                validation. La version ci-dessus reste en ligne.
              </p>
            )}
            {offre.demande?.etat === "refusee" && (
              <p className="mt-2 rounded-md bg-danger-soft px-3 py-2 text-small text-danger">
                Dernière modification refusée
                {offre.demande.motifRefus ? ` : ${offre.demande.motifRefus}` : "."}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {/* Interrupteur ouverte / clôturée */}
          <button
            type="button"
            role="switch"
            aria-checked={ouverte}
            aria-label={`Offre « ${offre.titre} » ouverte`}
            title={expiree ? "Date limite passée : modifie-la pour rouvrir l'offre." : undefined}
            onClick={onBasculer}
            disabled={enCours || expiree}
            className="inline-flex min-h-11 items-center gap-2 rounded-md px-3 text-small font-semibold text-ink-body hover:bg-surface-subtle disabled:cursor-not-allowed disabled:hover:bg-transparent"
          >
            <span
              aria-hidden
              className={`relative h-6 w-10 rounded-full transition ${
                ouverte ? "bg-success" : "bg-line-strong"
              } ${expiree ? "opacity-50" : ""}`}
            >
              <span
                className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-surface shadow-xs transition ${
                  ouverte ? "translate-x-4" : ""
                }`}
              />
            </span>
            <span className={ouverte ? "text-success" : "text-ink-muted"}>
              {ouverte ? "Ouverte" : "Clôturée"}
            </span>
          </button>

          <Link
            href={`${base}/${offre.id}`}
            aria-label={`Modifier « ${offre.titre} »`}
            className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line-strong px-4 text-small font-semibold text-plum hover:bg-surface-subtle"
          >
            <Pencil size={16} aria-hidden />
            Modifier
          </Link>
          <button
            type="button"
            onClick={onSupprimer}
            aria-label={`Supprimer « ${offre.titre} »`}
            className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line-strong px-4 text-small font-semibold text-danger hover:bg-danger-soft"
          >
            <Trash2 size={16} aria-hidden />
            Supprimer
          </button>
        </div>
      </div>
    </li>
  );
}
