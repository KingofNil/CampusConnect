"use client";

import { useEffect, useState } from "react";
import { CircleAlert, ImageUp } from "lucide-react";
import { LOGO_TAILLE_MAX, LOGO_TYPES } from "@/lib/entreprises";

// Choix d'un logo avec aperçu. Vérifie le format et la taille avant l'envoi
// (le serveur revérifie). onChange(null) quand le fichier est retiré ou refusé.
export default function ChampLogo({
  logoActuel,
  onChange,
  erreurServeur,
}: {
  logoActuel: string | null;
  onChange: (fichier: File | null) => void;
  erreurServeur?: string;
}) {
  const [apercu, setApercu] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  // Libère l'URL temporaire de l'aperçu.
  useEffect(() => () => {
    if (apercu) URL.revokeObjectURL(apercu);
  }, [apercu]);

  function choisir(e: React.ChangeEvent<HTMLInputElement>) {
    const fichier = e.target.files?.[0] ?? null;
    setErreur(null);
    if (!fichier) {
      setApercu(null);
      onChange(null);
      return;
    }
    if (!LOGO_TYPES.includes(fichier.type) || fichier.size > LOGO_TAILLE_MAX) {
      setErreur(
        !LOGO_TYPES.includes(fichier.type)
          ? "Format accepté : PNG, JPEG ou WebP."
          : "Le logo doit faire 500 Ko maximum.",
      );
      e.target.value = "";
      setApercu(null);
      onChange(null);
      return;
    }
    setApercu(URL.createObjectURL(fichier));
    onChange(fichier);
  }

  const message = erreur ?? erreurServeur;
  const image = apercu ?? logoActuel;

  return (
    <div>
      <span className="text-small font-semibold text-ink">
        Logo <span className="font-normal text-ink-muted">(facultatif)</span>
      </span>
      <div className="mt-1 flex items-center gap-4">
        <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-md border border-line bg-surface-subtle">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element -- aperçu local ou image de l'API
            <img src={image} alt="Aperçu du logo" className="size-full object-contain p-1" />
          ) : (
            <ImageUp size={24} aria-hidden className="text-ink-placeholder" />
          )}
        </div>
        <div className="min-w-0">
          <label
            htmlFor="champ-logo"
            className="inline-flex min-h-11 cursor-pointer items-center rounded-md border border-line-strong px-4 text-small font-semibold text-plum hover:bg-surface-subtle"
          >
            {image ? "Changer le logo" : "Choisir un logo"}
          </label>
          <input
            id="champ-logo"
            type="file"
            accept={LOGO_TYPES.join(",")}
            onChange={choisir}
            aria-describedby="champ-logo-aide"
            className="sr-only"
          />
          <p id="champ-logo-aide" className="mt-1 text-caption text-ink-muted">
            PNG, JPEG ou WebP, 500 Ko maximum.
          </p>
        </div>
      </div>
      {message && (
        <p className="mt-1 flex items-center gap-1 text-caption font-medium text-danger">
          <CircleAlert size={14} aria-hidden />
          Erreur : {message}
        </p>
      )}
    </div>
  );
}
