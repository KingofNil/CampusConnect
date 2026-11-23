import { Briefcase } from "lucide-react";
import type { TypeOffre } from "@/lib/offres";

// Badge du type de contrat : libellé + icône, pas seulement la couleur.
export default function BadgeContrat({ contrat }: { contrat: TypeOffre }) {
  const style =
    contrat === "Stage" ? "bg-coral-soft text-coral-text" : "bg-plum-soft text-plum";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-sm px-2.5 py-1 text-caption font-medium ${style}`}
    >
      <Briefcase size={14} aria-hidden />
      {contrat}
    </span>
  );
}
