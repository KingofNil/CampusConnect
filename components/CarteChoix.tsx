import Link from "next/link";
import { ArrowRight } from "lucide-react";

// Grande carte cliquable pour choisir un espace (accueil, /gestion).
export default function CarteChoix({
  href,
  icone,
  titre,
  texte,
  action,
  accent = "plum",
}: {
  href: string;
  icone: React.ReactNode;
  titre: string;
  texte: string;
  action: string;
  accent?: "plum" | "coral";
}) {
  const coral = accent === "coral";

  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-lg border border-line bg-surface transition hover:-translate-y-1 hover:border-line-strong hover:shadow-hover"
    >
      {/* Bandeau illustré */}
      <span
        aria-hidden
        className={`relative flex h-44 items-center justify-center overflow-hidden ${
          coral ? "bg-coral-soft" : "bg-plum-soft"
        }`}
      >
        <span
          className={`absolute -top-12 -right-10 size-44 rounded-full ${
            coral ? "bg-coral/15" : "bg-plum/10"
          }`}
        />
        <span
          className={`absolute -bottom-10 left-8 size-28 rounded-full ${
            coral ? "bg-coral/20" : "bg-plum/15"
          }`}
        />
        <span
          className={`relative flex size-20 items-center justify-center rounded-full bg-surface shadow-xs transition group-hover:scale-105 ${
            coral ? "text-coral-text" : "text-plum"
          }`}
        >
          {icone}
        </span>
      </span>

      <span className="flex flex-1 flex-col p-8">
        <span className="font-display text-h2 font-bold text-ink">{titre}</span>
        <span className="mt-2 flex-1 text-body text-ink-muted">{texte}</span>
        <span className="mt-6 inline-flex min-h-11 w-fit items-center gap-2 rounded-md bg-plum px-5 font-semibold text-surface group-hover:bg-plum-strong">
          {action}
          <ArrowRight
            size={18}
            aria-hidden
            className="transition group-hover:translate-x-0.5"
          />
        </span>
      </span>
    </Link>
  );
}
