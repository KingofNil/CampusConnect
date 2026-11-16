"use client";

import { CircleAlert, CircleCheck } from "lucide-react";
import { useState } from "react";

// Démo de la validation du formulaire « Ajouter une entreprise ».
// Rien n'est enregistré : l'API n'existe pas encore.
export default function DemoFormulaire() {
  const [nom, setNom] = useState("");
  const [site, setSite] = useState("");
  const [erreurs, setErreurs] = useState<{ nom?: string; site?: string }>({});
  const [succes, setSucces] = useState<string | null>(null);

  function envoyer(e: React.FormEvent) {
    e.preventDefault();
    const nouvelles: typeof erreurs = {};
    if (!nom.trim()) nouvelles.nom = "Le nom de l'entreprise est obligatoire.";
    if (site.trim() && !/^https?:\/\/\S+\.\S+/.test(site.trim()))
      nouvelles.site =
        "Saisis une URL complète, par exemple https://entreprise.fr.";
    setErreurs(nouvelles);
    setSucces(
      Object.keys(nouvelles).length === 0
        ? `« ${nom.trim()} » serait enregistrée (démo : rien n'est sauvegardé).`
        : null,
    );
  }

  const champ =
    "mt-1 block min-h-11 w-full rounded-md border bg-surface px-3 text-body text-ink placeholder:text-ink-placeholder";

  return (
    <form
      onSubmit={envoyer}
      noValidate
      className="rounded-lg border border-line bg-surface p-5"
    >
      <h3 className="font-display text-h3 font-bold text-ink">
        Ajouter une entreprise
      </h3>
      <p className="mt-1 text-small text-ink-muted">
        Essaie d&apos;envoyer le formulaire vide ou avec une URL invalide.
      </p>

      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="demo-nom" className="text-small font-semibold text-ink">
            Nom <span className="font-normal text-ink-muted">(obligatoire)</span>
          </label>
          <input
            id="demo-nom"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            aria-invalid={!!erreurs.nom}
            aria-describedby={erreurs.nom ? "demo-nom-erreur" : undefined}
            placeholder="NordTech"
            className={`${champ} ${erreurs.nom ? "border-danger" : "border-line-strong"}`}
          />
          {erreurs.nom && (
            <p
              id="demo-nom-erreur"
              className="mt-1 flex items-center gap-1 text-caption font-medium text-danger"
            >
              <CircleAlert size={14} aria-hidden />
              Erreur : {erreurs.nom}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="demo-site" className="text-small font-semibold text-ink">
            Site web
          </label>
          <input
            id="demo-site"
            type="url"
            value={site}
            onChange={(e) => setSite(e.target.value)}
            aria-invalid={!!erreurs.site}
            aria-describedby={erreurs.site ? "demo-site-erreur" : undefined}
            placeholder="https://entreprise.fr"
            className={`${champ} ${erreurs.site ? "border-danger" : "border-line-strong"}`}
          />
          {erreurs.site && (
            <p
              id="demo-site-erreur"
              className="mt-1 flex items-center gap-1 text-caption font-medium text-danger"
            >
              <CircleAlert size={14} aria-hidden />
              Erreur : {erreurs.site}
            </p>
          )}
        </div>
      </div>

      <button
        type="submit"
        className="mt-5 min-h-11 rounded-md bg-plum px-5 font-semibold text-surface hover:bg-plum-strong"
      >
        Enregistrer l&apos;entreprise
      </button>

      {succes && (
        <p
          role="status"
          className="mt-4 flex items-center gap-2 rounded-md bg-success-soft px-3 py-2 text-small font-medium text-success"
        >
          <CircleCheck size={16} aria-hidden />
          {succes}
        </p>
      )}
    </form>
  );
}
