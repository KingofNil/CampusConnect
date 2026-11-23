"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CircleAlert } from "lucide-react";
import OffreForm from "@/components/gestion/OffreForm";
import { ApiError, messageErreur } from "@/lib/api/client";
import { listerEntreprises, recupererEntreprise } from "@/lib/api/entreprises";
import { recupererOffre } from "@/lib/api/offres";
import type { Entreprise } from "@/lib/entreprises";
import type { Offre } from "@/lib/offres";

// Charge la liste des entreprises (et l'offre à modifier si un id est donné),
// puis affiche le formulaire. Espace entreprise : seule sa fiche est proposée.
export default function ChargerOffreForm({
  id,
  entrepriseIdInitial,
  entrepriseImposee,
}: {
  id?: number;
  entrepriseIdInitial?: number;
  entrepriseImposee?: number; // compte entreprise : id de sa fiche
}) {
  const espace = entrepriseImposee ? "entreprise" : "ecole";
  const retour = espace === "ecole" ? "/gestion/offre" : "/entreprise";
  const [donnees, setDonnees] = useState<{ entreprises: Entreprise[]; offre?: Offre } | null>(
    null,
  );
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    let actif = true;
    const entreprises = entrepriseImposee
      ? recupererEntreprise(entrepriseImposee).then((e) => [e])
      : listerEntreprises();
    Promise.all([entreprises, id !== undefined ? recupererOffre(id) : undefined])
      .then(([entreprises, offre]) => actif && setDonnees({ entreprises, offre }))
      .catch((err) => {
        if (!actif) return;
        setErreur(
          err instanceof ApiError && err.status === 404
            ? "Cette offre n'existe pas ou a été supprimée."
            : messageErreur(err),
        );
      });
    return () => {
      actif = false;
    };
  }, [id, entrepriseImposee]);

  if (erreur)
    return (
      <div className="rounded-lg border border-line bg-surface p-5">
        <p
          role="alert"
          className="flex items-center gap-2 rounded-md bg-danger-soft px-3 py-2 text-small font-medium text-danger"
        >
          <CircleAlert size={16} aria-hidden />
          Erreur : {erreur}
        </p>
        <Link
          href={retour}
          className="mt-4 inline-flex min-h-11 items-center rounded-md bg-plum px-5 font-semibold text-surface hover:bg-plum-strong"
        >
          Revenir à la liste
        </Link>
      </div>
    );

  if (!donnees)
    return (
      <p className="rounded-lg border border-line bg-surface p-10 text-center text-small text-ink-muted">
        Chargement…
      </p>
    );

  if (donnees.entreprises.length === 0)
    return (
      <div className="rounded-lg border border-dashed border-line-strong bg-surface p-10 text-center">
        <p className="text-title font-semibold text-ink">Aucune entreprise enregistrée.</p>
        <p className="mt-1 text-small text-ink-muted">
          Une offre doit être rattachée à une entreprise : ajoute d&apos;abord une fiche
          entreprise.
        </p>
        <Link
          href="/gestion/entreprise/new"
          className="mt-4 inline-flex min-h-11 items-center rounded-md bg-plum px-5 font-semibold text-surface hover:bg-plum-strong"
        >
          Ajouter une entreprise
        </Link>
      </div>
    );

  return (
    <OffreForm
      entreprises={donnees.entreprises}
      offre={donnees.offre}
      entrepriseIdInitial={entrepriseImposee ?? entrepriseIdInitial}
      espace={espace}
    />
  );
}
