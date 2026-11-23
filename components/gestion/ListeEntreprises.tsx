"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  CircleAlert,
  CircleCheck,
  ExternalLink,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Search,
  Briefcase,
  Trash2,
} from "lucide-react";
import DialogueConfirmation from "@/components/gestion/DialogueConfirmation";
import { messageErreur } from "@/lib/api/client";
import { listerEntreprises, supprimerEntreprise } from "@/lib/api/entreprises";
import { listerOffres } from "@/lib/api/offres";
import type { Entreprise } from "@/lib/entreprises";
import { effacerFlash, lireFlash } from "@/lib/flash";
import { normaliser } from "@/lib/texte";

export default function ListeEntreprises() {
  const [entreprises, setEntreprises] = useState<Entreprise[] | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [succes, setSucces] = useState<string | null>(lireFlash);
  const [recherche, setRecherche] = useState("");
  const [aSupprimer, setASupprimer] = useState<Entreprise | null>(null);
  const [suppression, setSuppression] = useState(false);
  // Nombre d'offres par entreprise (affiché sur la fiche et dans la confirmation)
  const [nbOffres, setNbOffres] = useState<Record<number, number>>({});

  useEffect(() => {
    let actif = true;
    effacerFlash(); // le message du formulaire est affiché une seule fois
    Promise.all([listerEntreprises(), listerOffres()])
      .then(([liste, offres]) => {
        if (!actif) return;
        const compte: Record<number, number> = {};
        for (const o of offres) compte[o.entrepriseId] = (compte[o.entrepriseId] ?? 0) + 1;
        setNbOffres(compte);
        setEntreprises(liste);
      })
      .catch((err) => actif && setErreur(messageErreur(err)));
    return () => {
      actif = false;
    };
  }, []);

  const resultats = useMemo(() => {
    if (!entreprises) return [];
    const terme = normaliser(recherche.trim());
    if (!terme) return entreprises;
    return entreprises.filter((e) =>
      normaliser(`${e.nom} ${e.secteur ?? ""} ${e.ville ?? ""}`).includes(terme),
    );
  }, [entreprises, recherche]);

  async function confirmerSuppression() {
    if (!aSupprimer) return;
    setSuppression(true);
    setErreur(null);
    setSucces(null);
    try {
      const { offresSupprimees: n } = await supprimerEntreprise(aSupprimer.id);
      setEntreprises((liste) => liste?.filter((e) => e.id !== aSupprimer.id) ?? null);
      setSucces(
        `« ${aSupprimer.nom} » a été supprimée` +
          (n > 0 ? `, avec ${n} offre${n > 1 ? "s" : ""}.` : "."),
      );
    } catch (err) {
      setErreur(messageErreur(err));
    } finally {
      setSuppression(false);
      setASupprimer(null);
    }
  }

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
          <label htmlFor="recherche-entreprise" className="sr-only">
            Rechercher une entreprise
          </label>
          <input
            id="recherche-entreprise"
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Nom, secteur ou ville"
            className="min-h-11 flex-1 bg-transparent text-body text-ink outline-none placeholder:text-ink-placeholder"
          />
        </form>
        <Link
          href="/gestion/entreprise/new"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-plum px-5 font-semibold text-surface hover:bg-plum-strong"
        >
          <Plus size={18} aria-hidden />
          Ajouter une entreprise
        </Link>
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
      {entreprises === null && !erreur ? (
        <p className="rounded-lg border border-line bg-surface p-10 text-center text-small text-ink-muted">
          Chargement des entreprises…
        </p>
      ) : entreprises !== null ? (
        <section aria-labelledby="titre-liste">
          <h2
            id="titre-liste"
            className="mb-4 font-display text-h3 font-bold text-ink"
            aria-live="polite"
          >
            {resultats.length} entreprise{resultats.length > 1 ? "s" : ""}
          </h2>

          {resultats.length > 0 ? (
            <ul className="space-y-3">
              {resultats.map((e) => (
                <li
                  key={e.id}
                  className="rounded-lg border border-line bg-surface p-5 transition hover:border-line-strong hover:shadow-hover"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <div
                        aria-hidden
                        className="flex size-11 shrink-0 items-center justify-center rounded-md bg-plum-soft font-display text-title text-plum"
                      >
                        {e.nom.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-title font-semibold text-ink">{e.nom}</h3>
                        <p className="mt-0.5 text-caption font-medium text-ink-muted">
                          {e.secteur ?? "Secteur non renseigné"}
                        </p>
                        <ul className="mt-3 flex flex-wrap gap-2 text-caption font-medium">
                          {e.ville && (
                            <Etiquette icone={<MapPin size={14} />}>{e.ville}</Etiquette>
                          )}
                          <Etiquette icone={<Briefcase size={14} />}>
                            {nbOffres[e.id] ?? 0} offre{(nbOffres[e.id] ?? 0) > 1 ? "s" : ""}
                          </Etiquette>
                          {e.email && (
                            <Etiquette icone={<Mail size={14} />}>
                              <a href={`mailto:${e.email}`} className="hover:underline">
                                {e.email}
                              </a>
                            </Etiquette>
                          )}
                          {e.tel && (
                            <Etiquette icone={<Phone size={14} />}>
                              <a
                                href={`tel:${e.tel.replace(/[\s.-]/g, "")}`}
                                className="hover:underline"
                              >
                                {e.tel}
                              </a>
                            </Etiquette>
                          )}
                          {e.siteWeb && (
                            <Etiquette icone={<ExternalLink size={14} />}>
                              <a
                                href={e.siteWeb}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hover:underline"
                              >
                                {e.siteWeb.replace(/^https?:\/\//, "")}
                              </a>
                            </Etiquette>
                          )}
                        </ul>
                      </div>
                    </div>

                    <div className="flex shrink-0 gap-2">
                      <Link
                        href={`/gestion/entreprise/${e.id}`}
                        aria-label={`Modifier « ${e.nom} »`}
                        className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line-strong px-4 text-small font-semibold text-plum hover:bg-surface-subtle"
                      >
                        <Pencil size={16} aria-hidden />
                        Modifier
                      </Link>
                      <button
                        type="button"
                        onClick={() => setASupprimer(e)}
                        aria-label={`Supprimer « ${e.nom} »`}
                        className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line-strong px-4 text-small font-semibold text-danger hover:bg-danger-soft"
                      >
                        <Trash2 size={16} aria-hidden />
                        Supprimer
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-lg border border-dashed border-line-strong bg-surface p-10 text-center">
              <p className="text-title font-semibold text-ink">Aucune entreprise trouvée.</p>
              <p className="mt-1 text-small text-ink-muted">
                {entreprises.length === 0
                  ? "Ajoute la première fiche entreprise."
                  : "Modifie ta recherche."}
              </p>
            </div>
          )}
        </section>
      ) : null}

      {/* Confirmation de suppression */}
      <DialogueConfirmation
        ouvert={aSupprimer !== null}
        titre="Supprimer cette entreprise ?"
        libelleConfirmer="Supprimer la fiche"
        enCours={suppression}
        onConfirmer={confirmerSuppression}
        onFermer={() => !suppression && setASupprimer(null)}
      >
        <p>La fiche « {aSupprimer?.nom} » sera définitivement supprimée.</p>
        {aSupprimer && (nbOffres[aSupprimer.id] ?? 0) > 0 && (
          <p className="rounded-md bg-warning-soft px-3 py-2 text-small font-medium text-warning">
            {nbOffres[aSupprimer.id] > 1
              ? `Ses ${nbOffres[aSupprimer.id]} offres seront aussi supprimées.`
              : "Son offre sera aussi supprimée."}
          </p>
        )}
      </DialogueConfirmation>
    </div>
  );
}

function Etiquette({ icone, children }: { icone: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="inline-flex min-w-0 items-center gap-1 rounded-sm bg-surface-subtle px-2.5 py-1 text-ink-body">
      <span aria-hidden className="shrink-0">
        {icone}
      </span>
      <span className="truncate">{children}</span>
    </li>
  );
}
