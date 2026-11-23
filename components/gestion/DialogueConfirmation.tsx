"use client";

import { useEffect, useRef } from "react";

type Props = {
  ouvert: boolean;
  titre: string;
  children: React.ReactNode;
  libelleConfirmer: string;
  enCours?: boolean;
  onConfirmer: () => void;
  onFermer: () => void;
};

// Fenêtre modale de confirmation (suppression…), basée sur <dialog>.
export default function DialogueConfirmation({
  ouvert,
  titre,
  children,
  libelleConfirmer,
  enCours = false,
  onConfirmer,
  onFermer,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (ouvert && !d.open) d.showModal();
    if (!ouvert && d.open) d.close();
  }, [ouvert]);

  return (
    <dialog
      ref={ref}
      onClose={onFermer}
      onCancel={(e) => enCours && e.preventDefault()}
      aria-labelledby="dialogue-titre"
      className="m-auto w-[min(440px,calc(100%-32px))] rounded-lg border border-line bg-surface p-6 shadow-hover backdrop:bg-ink/40"
    >
      <h2 id="dialogue-titre" className="font-display text-h3 font-bold text-ink">
        {titre}
      </h2>
      <div className="mt-2 space-y-2 text-body text-ink-body">{children}</div>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={onFermer}
          disabled={enCours}
          className="min-h-11 rounded-md px-5 font-semibold text-plum hover:bg-surface-subtle"
        >
          Annuler
        </button>
        <button
          type="button"
          onClick={onConfirmer}
          disabled={enCours}
          className="min-h-11 rounded-md bg-danger px-5 font-semibold text-surface hover:opacity-90 disabled:cursor-wait disabled:opacity-70"
        >
          {enCours ? "Suppression…" : libelleConfirmer}
        </button>
      </div>
    </dialog>
  );
}
