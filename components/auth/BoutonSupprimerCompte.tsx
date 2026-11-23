"use client";

import { useState, useTransition } from "react";
import { CircleAlert, Trash2 } from "lucide-react";
import { supprimerCompte } from "@/app/gestion/actions";
import DialogueConfirmation from "@/components/gestion/DialogueConfirmation";

export default function BoutonSupprimerCompte({ id, nom }: { id: number; nom: string }) {
  const [ouvert, setOuvert] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();

  function confirmer() {
    demarrer(async () => {
      const resultat = await supprimerCompte(id);
      setErreur(resultat.erreur ?? null);
      setOuvert(false);
    });
  }

  return (
    <div className="flex shrink-0 flex-col items-end gap-1">
      <button
        type="button"
        onClick={() => setOuvert(true)}
        aria-label={`Supprimer le compte de ${nom}`}
        className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line-strong px-4 text-small font-semibold text-danger hover:bg-danger-soft"
      >
        <Trash2 size={16} aria-hidden />
        Supprimer
      </button>
      {erreur && (
        <p role="alert" className="flex items-center gap-1 text-caption font-medium text-danger">
          <CircleAlert size={14} aria-hidden />
          {erreur}
        </p>
      )}
      <DialogueConfirmation
        ouvert={ouvert}
        titre="Supprimer ce compte ?"
        libelleConfirmer="Supprimer le compte"
        enCours={enCours}
        onConfirmer={confirmer}
        onFermer={() => !enCours && setOuvert(false)}
      >
        <p>{nom} ne pourra plus se connecter à l&apos;espace école.</p>
      </DialogueConfirmation>
    </div>
  );
}
