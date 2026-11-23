import { CircleAlert } from "lucide-react";

// Compte entreprise sans fiche rattachée (fiche supprimée ou oubli à la création).
export default function SansFiche() {
  return (
    <p
      role="alert"
      className="flex items-center gap-2 rounded-md bg-warning-soft px-3 py-2 text-small font-medium text-warning"
    >
      <CircleAlert size={16} aria-hidden />
      Ton compte n&apos;est rattaché à aucune fiche entreprise. Contacte l&apos;école.
    </p>
  );
}
