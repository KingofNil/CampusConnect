"use client";

import { useActionState } from "react";
import { CircleAlert } from "lucide-react";
import { seConnecter } from "@/app/connexion/actions";

export default function FormulaireConnexion() {
  const [etat, action, enCours] = useActionState(seConnecter, undefined);
  const erreurs = etat?.champs ?? {};

  const champ = (enErreur: boolean) =>
    `mt-1 block min-h-11 w-full rounded-md border bg-surface px-3 text-body text-ink placeholder:text-ink-placeholder ${
      enErreur ? "border-danger" : "border-line-strong"
    }`;

  return (
    <form action={action} noValidate className="space-y-5">
      {etat?.erreur && (
        <p
          role="alert"
          className="flex items-center gap-2 rounded-md bg-danger-soft px-3 py-2 text-small font-medium text-danger"
        >
          <CircleAlert size={16} aria-hidden />
          {etat.erreur}
        </p>
      )}

      <div>
        <label htmlFor="email" className="text-small font-semibold text-ink">
          Mail
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          defaultValue={etat?.email}
          key={etat?.email}
          aria-invalid={!!erreurs.email}
          aria-describedby={erreurs.email ? "email-erreur" : undefined}
          placeholder="prenom.nom@exemple.fr"
          className={champ(!!erreurs.email)}
        />
        {erreurs.email && (
          <p id="email-erreur" className="mt-1 flex items-center gap-1 text-caption font-medium text-danger">
            <CircleAlert size={14} aria-hidden />
            Erreur : {erreurs.email}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="motDePasse" className="text-small font-semibold text-ink">
          Mot de passe
        </label>
        <input
          id="motDePasse"
          name="motDePasse"
          type="password"
          autoComplete="current-password"
          aria-invalid={!!erreurs.motDePasse}
          aria-describedby={erreurs.motDePasse ? "motDePasse-erreur" : undefined}
          className={champ(!!erreurs.motDePasse)}
        />
        {erreurs.motDePasse && (
          <p
            id="motDePasse-erreur"
            className="mt-1 flex items-center gap-1 text-caption font-medium text-danger"
          >
            <CircleAlert size={14} aria-hidden />
            Erreur : {erreurs.motDePasse}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={enCours}
        className="min-h-11 w-full rounded-md bg-plum px-5 font-semibold text-surface hover:bg-plum-strong disabled:cursor-wait disabled:opacity-70"
      >
        {enCours ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
