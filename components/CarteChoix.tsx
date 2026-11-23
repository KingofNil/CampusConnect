import Link from "next/link";
import { ArrowRight } from "lucide-react";

// Grande carte cliquable pour choisir un espace (accueil, /gestion).
export default function CarteChoix({
  href,
  icone,
  titre,
  texte,
  accent = "plum",
}: {
  href: string;
  icone: React.ReactNode;
  titre: string;
  texte: string;
  accent?: "plum" | "coral";
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col rounded-lg border border-line bg-surface p-8 transition hover:-translate-y-px hover:border-line-strong hover:shadow-hover"
    >
      <span
        aria-hidden
        className={`flex size-12 items-center justify-center rounded-md ${
          accent === "coral" ? "bg-coral-soft text-coral-text" : "bg-plum-soft text-plum"
        }`}
      >
        {icone}
      </span>
      <span className="mt-5 font-display text-h2 font-bold text-ink">{titre}</span>
      <span className="mt-2 flex-1 text-body text-ink-muted">{texte}</span>
      <span className="mt-6 inline-flex items-center gap-2 font-semibold text-plum">
        Entrer
        <ArrowRight
          size={18}
          aria-hidden
          className="transition group-hover:translate-x-0.5"
        />
      </span>
    </Link>
  );
}
