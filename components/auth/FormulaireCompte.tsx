"use client";

import Link from "next/link";
import { useActionState } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";
import { creerCompte, modifierCompte } from "@/app/gestion/actions";
import type { Role } from "@/lib/auth/utilisateurs";

type NomChamp = "nom" | "email" | "motDePasse" | "role";

type Props = {
  // Absent : création. Présent : modification de ce compte.
  compte?: { id: number; nom: string; email: string; role: Role };
};

export default function FormulaireCompte({ compte }: Props) {
  const [etat, action, enCours] = useActionState(
    compte ? modifierCompte.bind(null, compte.id) : creerCompte,
    undefined,
  );
  const erreurs = etat?.champs ?? {};
  // Après une erreur : ce qui a été saisi ; sinon les valeurs du compte (ou vide).
  const valeurs = etat?.valeurs ?? compte;

  const attributs = (champ: NomChamp) => ({
    id: `compte-${champ}`,
    name: champ,
    "aria-invalid": !!erreurs[champ],
    "aria-describedby": erreurs[champ] ? `compte-${champ}-erreur` : undefined,
    className: `mt-1 block min-h-11 w-full rounded-md border bg-surface px-3 text-body text-ink placeholder:text-ink-placeholder ${
      erreurs[champ] ? "border-danger" : "border-line-strong"
    }`,
  });

  // key : vide le formulaire après une création réussie.
  return (
    <form action={action} noValidate className="space-y-4" key={etat?.ok}>
      {etat?.ok && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-md bg-success-soft px-3 py-2 text-small font-medium text-success"
        >
          <CircleCheck size={16} aria-hidden />
          {etat.ok}
        </p>
      )}
      {etat?.erreur && (
        <p
          role="alert"
          className="flex items-center gap-2 rounded-md bg-danger-soft px-3 py-2 text-small font-medium text-danger"
        >
          <CircleAlert size={16} aria-hidden />
          Erreur : {etat.erreur}
        </p>
      )}

      <Champ champ="nom" label="Nom" erreur={erreurs.nom}>
        <input {...attributs("nom")} defaultValue={valeurs?.nom} placeholder="Prénom Nom" />
      </Champ>

      <Champ champ="email" label="Mail (identifiant)" erreur={erreurs.email}>
        <input
          {...attributs("email")}
          type="email"
          autoComplete="off"
          defaultValue={valeurs?.email}
          placeholder="prenom.nom@ecole.fr"
        />
      </Champ>

      <Champ
        champ="motDePasse"
        label={
          compte
            ? "Nouveau mot de passe (laisse vide pour le garder)"
            : "Mot de passe (8 caractères minimum)"
        }
        erreur={erreurs.motDePasse}
      >
        <input {...attributs("motDePasse")} type="password" autoComplete="new-password" />
      </Champ>

      <Champ champ="role" label="Rôle" erreur={erreurs.role}>
        <select {...attributs("role")} defaultValue={valeurs?.role ?? "gestionnaire"}>
          <option value="gestionnaire">Gestionnaire</option>
          <option value="admin">Admin</option>
        </select>
      </Champ>

      <div className={compte ? "flex flex-wrap items-center gap-3 pt-2" : ""}>
        <button
          type="submit"
          disabled={enCours}
          className={`min-h-11 rounded-md bg-plum px-5 font-semibold text-surface hover:bg-plum-strong disabled:cursor-wait disabled:opacity-70 ${
            compte ? "" : "w-full"
          }`}
        >
          {enCours
            ? "Enregistrement…"
            : compte
              ? "Enregistrer les modifications"
              : "Créer le compte"}
        </button>
        {compte && (
          <Link
            href="/gestion/comptes"
            className="inline-flex min-h-11 items-center rounded-md px-5 font-semibold text-plum hover:bg-surface-subtle"
          >
            Annuler
          </Link>
        )}
      </div>
    </form>
  );
}

function Champ({
  champ,
  label,
  erreur,
  children,
}: {
  champ: NomChamp;
  label: string;
  erreur?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={`compte-${champ}`} className="text-small font-semibold text-ink">
        {label}
      </label>
      {children}
      {erreur && (
        <p
          id={`compte-${champ}-erreur`}
          className="mt-1 flex items-center gap-1 text-caption font-medium text-danger"
        >
          <CircleAlert size={14} aria-hidden />
          Erreur : {erreur}
        </p>
      )}
    </div>
  );
}
