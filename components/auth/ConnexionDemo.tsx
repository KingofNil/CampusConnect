"use client";

import { useActionState } from "react";
import { CircleAlert, Zap } from "lucide-react";
import { seConnecterDemo } from "@/app/connexion/actions";
import { libellesRole, roles } from "@/lib/roles";

// Boutons de connexion rapide (présentation) : un par rôle, sans identifiants.
// Affichés seulement si la connexion de démo est activée (voir lib/auth/demo.ts).
export default function ConnexionDemo() {
  const [etat, action, enCours] = useActionState(seConnecterDemo, undefined);

  return (
    <div className="mt-6 rounded-md border border-dashed border-line-strong p-4">
      <p className="flex items-center gap-2 text-small font-semibold text-ink">
        <Zap size={16} aria-hidden />
        Connexion rapide (démo)
      </p>
      {etat?.erreur && (
        <p role="alert" className="mt-2 flex items-center gap-2 text-caption font-medium text-danger">
          <CircleAlert size={14} aria-hidden />
          {etat.erreur}
        </p>
      )}
      <form action={action} className="mt-3 grid grid-cols-2 gap-2">
        {roles.map((role) => (
          <button
            key={role}
            type="submit"
            name="role"
            value={role}
            disabled={enCours}
            className="min-h-11 rounded-md border border-line-strong bg-surface px-3 text-small font-semibold text-plum hover:bg-plum-soft disabled:cursor-wait disabled:opacity-70"
          >
            {libellesRole[role]}
          </button>
        ))}
      </form>
    </div>
  );
}
