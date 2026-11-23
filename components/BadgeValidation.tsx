import { CircleCheck, CircleX, Clock } from "lucide-react";
import type { StatutValidation } from "@/lib/entreprises";

// Statut de validation par l'école : libellé + icône (jamais la couleur seule).
export default function BadgeValidation({ statut }: { statut: StatutValidation }) {
  const style = {
    en_attente: { classe: "bg-warning-soft text-warning", icone: <Clock size={14} />, texte: "En attente de validation" },
    validee: { classe: "bg-success-soft text-success", icone: <CircleCheck size={14} />, texte: "Validée" },
    refusee: { classe: "bg-danger-soft text-danger", icone: <CircleX size={14} />, texte: "Refusée" },
  }[statut];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-sm px-2.5 py-1 text-caption font-medium ${style.classe}`}
    >
      <span aria-hidden>{style.icone}</span>
      {style.texte}
    </span>
  );
}
