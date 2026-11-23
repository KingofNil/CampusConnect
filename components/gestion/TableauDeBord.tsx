"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Briefcase,
  Building2,
  CircleAlert,
  CircleCheck,
  Clock,
  Inbox,
  Plus,
  TriangleAlert,
} from "lucide-react";
import BadgeContrat from "@/components/BadgeContrat";
import LogoEntreprise from "@/components/LogoEntreprise";
import { messageErreur } from "@/lib/api/client";
import { listerEntreprises } from "@/lib/api/entreprises";
import { listerModifications } from "@/lib/api/modifications";
import { listerDemandesOffres, listerOffres } from "@/lib/api/offres";
import type { Entreprise } from "@/lib/entreprises";
import { joursRestants, statutEffectif, type Offre } from "@/lib/offres";

const SEUIL_JOURS = 7; // « se clôture bientôt »

// Indicateurs et listes « à surveiller » de l'espace école.
export default function TableauDeBord() {
  const [donnees, setDonnees] = useState<{
    offres: Offre[];
    entreprises: Entreprise[];
    fichesEnAttente: number;
  } | null>(
    null,
  );
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    let actif = true;
    Promise.all([listerOffres(), listerEntreprises(), listerModifications(), listerDemandesOffres()])
      .then(
        ([offres, entreprises, modifs, demandes]) =>
          actif &&
          setDonnees({ offres, entreprises, fichesEnAttente: modifs.length + demandes.length }),
      )
      .catch((err) => actif && setErreur(messageErreur(err)));
    return () => {
      actif = false;
    };
  }, []);

  const stats = useMemo(() => {
    if (!donnees) return null;
    const { offres, entreprises } = donnees;
    // « Ouvertes » = visibles des étudiants : validées et pas clôturées.
    const ouvertes = offres.filter(
      (o) => o.validation === "validee" && statutEffectif(o) === "ouverte",
    );
    const bientot = ouvertes
      .map((o) => ({ offre: o, jours: joursRestants(o) }))
      .filter((x): x is { offre: Offre; jours: number } => x.jours !== null && x.jours <= SEUIL_JOURS)
      .sort((a, b) => a.jours - b.jours);
    const avecOffreOuverte = new Set(ouvertes.map((o) => o.entrepriseId));
    return {
      entreprises: entreprises.length,
      ouvertes: ouvertes.length,
      aValider:
        offres.filter((o) => o.validation === "en_attente").length + donnees.fichesEnAttente,
      bientot,
      sansOffre: entreprises.filter((e) => !avecOffreOuverte.has(e.id)),
      parId: new Map(entreprises.map((e) => [e.id, e])),
    };
  }, [donnees]);

  if (erreur)
    return (
      <p
        role="alert"
        className="flex items-center gap-2 rounded-md bg-danger-soft px-3 py-2 text-small font-medium text-danger"
      >
        <CircleAlert size={16} aria-hidden />
        Erreur : {erreur}
      </p>
    );

  return (
    <div className="space-y-6">
      {/* Indicateurs */}
      <section aria-label="Indicateurs" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tuile
          href="/gestion/entreprise"
          icone={<Building2 size={18} />}
          label="Entreprises partenaires"
          valeur={stats?.entreprises}
          detail="fiches enregistrées"
        />
        <Tuile
          href="/gestion/offre"
          icone={<CircleCheck size={18} />}
          label="Offres ouvertes"
          valeur={stats?.ouvertes}
          detail="visibles par les étudiants"
          ton="succes"
        />
        <Tuile
          href="/gestion/offre"
          icone={<TriangleAlert size={18} />}
          label="Se clôturent bientôt"
          valeur={stats?.bientot.length}
          detail={`dans les ${SEUIL_JOURS} prochains jours`}
          ton={stats && stats.bientot.length > 0 ? "alerte" : undefined}
        />
        <Tuile
          href="/gestion/validations"
          icone={<Inbox size={18} />}
          label="À valider"
          valeur={stats?.aValider}
          detail="nouvelles offres et modifications"
          ton={stats && stats.aValider > 0 ? "alerte" : undefined}
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* À surveiller */}
        <Panneau
          titre="À surveiller"
          sousTitre={`Offres ouvertes qui se clôturent dans les ${SEUIL_JOURS} prochains jours`}
        >
          {!stats ? (
            <Chargement />
          ) : stats.bientot.length === 0 ? (
            <Vide texte="Aucune offre ne se clôture bientôt." />
          ) : (
            <ul className="divide-y divide-line">
              {stats.bientot.map(({ offre, jours }) => (
                <li key={offre.id}>
                  <Link
                    href={`/gestion/offre/${offre.id}`}
                    className="flex items-center gap-3 rounded-md px-2 py-3 hover:bg-surface-subtle"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-body font-semibold text-ink">{offre.titre}</p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-2 text-caption font-medium text-ink-muted">
                        {stats.parId.get(offre.entrepriseId)?.nom ?? "Entreprise inconnue"}
                        <BadgeContrat contrat={offre.type} />
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-sm bg-warning-soft px-2.5 py-1 text-caption font-medium text-warning">
                      <Clock size={14} aria-hidden />
                      {jours === 0 ? "Ce soir" : `${jours} j`}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panneau>

        {/* Entreprises sans offre ouverte */}
        <Panneau
          titre="Entreprises sans offre ouverte"
          sousTitre="Partenaires à relancer ou pour qui publier une offre"
        >
          {!stats ? (
            <Chargement />
          ) : stats.sansOffre.length === 0 ? (
            <Vide texte="Chaque entreprise a au moins une offre ouverte." />
          ) : (
            <ul className="divide-y divide-line">
              {stats.sansOffre.slice(0, 5).map((e) => (
                <li key={e.id} className="flex items-center gap-3 px-2 py-3">
                  <LogoEntreprise entreprise={e} taille="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-body font-semibold text-ink">{e.nom}</p>
                    <p className="truncate text-caption font-medium text-ink-muted">
                      {[e.secteur, e.ville].filter(Boolean).join(" · ") || "Aucune info"}
                    </p>
                  </div>
                  <Link
                    href={`/gestion/offre/new?entrepriseId=${e.id}`}
                    aria-label={`Ajouter une offre pour ${e.nom}`}
                    className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-md px-3 text-small font-semibold text-plum hover:bg-surface-subtle"
                  >
                    <Plus size={16} aria-hidden />
                    Offre
                  </Link>
                </li>
              ))}
              {stats.sansOffre.length > 5 && (
                <li className="px-2 pt-3">
                  <Link
                    href="/gestion/entreprise"
                    className="inline-flex items-center gap-1 text-small font-semibold text-plum hover:underline"
                  >
                    Voir les {stats.sansOffre.length} entreprises
                    <ArrowRight size={14} aria-hidden />
                  </Link>
                </li>
              )}
            </ul>
          )}
        </Panneau>
      </div>
    </div>
  );
}

function Tuile({
  href,
  icone,
  label,
  valeur,
  detail,
  ton,
}: {
  href: string;
  icone: React.ReactNode;
  label: string;
  valeur?: number;
  detail: string;
  ton?: "succes" | "alerte";
}) {
  const pastille =
    ton === "succes"
      ? "bg-success-soft text-success"
      : ton === "alerte"
        ? "bg-warning-soft text-warning"
        : "bg-plum-soft text-plum";

  return (
    <Link
      href={href}
      className="group min-w-0 rounded-lg border border-line bg-surface p-4 transition sm:p-5 hover:-translate-y-px hover:border-line-strong hover:shadow-hover"
    >
      <span className="flex items-start gap-2 sm:items-center">
        <span
          aria-hidden
          className={`flex size-8 shrink-0 items-center justify-center rounded-md ${pastille}`}
        >
          {icone}
        </span>
        <span className="text-small font-semibold text-ink-body">{label}</span>
      </span>
      <span className="mt-3 block font-display text-h1 font-bold text-ink">
        {valeur ?? <span className="text-ink-placeholder">–</span>}
      </span>
      <span className="mt-1 block text-caption font-medium text-ink-muted">{detail}</span>
    </Link>
  );
}

function Panneau({
  titre,
  sousTitre,
  children,
}: {
  titre: string;
  sousTitre: string;
  children: React.ReactNode;
}) {
  return (
    <section className="min-w-0 rounded-lg border border-line bg-surface p-5">
      <h2 className="font-display text-h3 font-bold text-ink">{titre}</h2>
      <p className="mt-0.5 text-small text-ink-muted">{sousTitre}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Chargement() {
  return <p className="px-2 py-6 text-center text-small text-ink-muted">Chargement…</p>;
}

function Vide({ texte }: { texte: string }) {
  return (
    <p className="flex items-center justify-center gap-2 rounded-md border border-dashed border-line-strong px-4 py-8 text-small text-ink-muted">
      <Briefcase size={16} aria-hidden />
      {texte}
    </p>
  );
}
