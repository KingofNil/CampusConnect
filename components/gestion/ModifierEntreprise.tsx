"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CircleAlert } from "lucide-react";
import EntrepriseForm from "@/components/gestion/EntrepriseForm";
import { ApiError } from "@/lib/api/client";
import { recupererEntreprise } from "@/lib/api/entreprises";
import type { Entreprise } from "@/lib/entreprises";

// Charge la fiche puis affiche le formulaire pré-rempli.
export default function ModifierEntreprise({ id }: { id: number }) {
  const [entreprise, setEntreprise] = useState<Entreprise | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    let actif = true;
    recupererEntreprise(id)
      .then((e) => actif && setEntreprise(e))
      .catch((err) => {
        if (!actif) return;
        setErreur(
          err instanceof ApiError && err.status === 404
            ? "Cette entreprise n'existe pas ou a été supprimée."
            : err instanceof Error
              ? err.message
              : String(err),
        );
      });
    return () => {
      actif = false;
    };
  }, [id]);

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
          href="/gestion/entreprise"
          className="mt-4 inline-flex min-h-11 items-center rounded-md bg-plum px-5 font-semibold text-surface hover:bg-plum-strong"
        >
          Revenir à la liste
        </Link>
      </div>
    );

  if (!entreprise)
    return (
      <p className="rounded-lg border border-line bg-surface p-10 text-center text-small text-ink-muted">
        Chargement de la fiche…
      </p>
    );

  return <EntrepriseForm entreprise={entreprise} />;
}
