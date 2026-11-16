import { Bookmark, Briefcase, CalendarDays, Clock, MapPin } from "lucide-react";
import type { OffreDemo } from "@/lib/demo-data";

type Props = {
  offre: OffreDemo;
  enregistree: boolean;
  onToggle: () => void;
};

export default function OffreCard({ offre, enregistree, onToggle }: Props) {
  const cloturee = offre.statut === "clôturée";

  return (
    <article className="rounded-lg border border-line bg-surface p-5 transition hover:-translate-y-px hover:border-line-strong hover:shadow-hover">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div
            aria-hidden
            className="flex size-11 shrink-0 items-center justify-center rounded-md bg-plum-soft font-display text-title text-plum"
          >
            {offre.entreprise.charAt(0)}
          </div>
          <div>
            <h3 className="text-title font-semibold text-ink">{offre.titre}</h3>
            <p className="mt-0.5 text-caption font-medium text-ink-muted">
              {offre.entreprise} · {offre.publiee}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggle}
          aria-pressed={enregistree}
          aria-label={
            enregistree
              ? `Retirer « ${offre.titre} » de ma sélection`
              : `Enregistrer « ${offre.titre} »`
          }
          className="-m-2 flex size-11 shrink-0 items-center justify-center rounded-md text-ink-muted hover:bg-surface-subtle"
        >
          <Bookmark
            size={20}
            strokeWidth={2}
            className={enregistree ? "fill-coral text-coral" : ""}
          />
        </button>
      </div>

      <ul className="mt-4 flex flex-wrap gap-2 text-caption font-medium">
        <li>
          <BadgeContrat contrat={offre.contrat} />
        </li>
        <Etiquette icone={<MapPin size={14} />}>{offre.ville}</Etiquette>
        <Etiquette icone={<Clock size={14} />}>{offre.duree}</Etiquette>
        <Etiquette icone={<CalendarDays size={14} />}>
          Début {offre.debut}
        </Etiquette>
        {cloturee && (
          <li className="rounded-full bg-surface-subtle px-3 py-1 text-ink-muted">
            Clôturée
          </li>
        )}
      </ul>
    </article>
  );
}

export function BadgeContrat({ contrat }: { contrat: OffreDemo["contrat"] }) {
  const style =
    contrat === "Stage"
      ? "bg-coral-soft text-coral-text"
      : "bg-plum-soft text-plum";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-sm px-2.5 py-1 text-caption font-medium ${style}`}
    >
      <Briefcase size={14} aria-hidden />
      {contrat}
    </span>
  );
}

function Etiquette({
  icone,
  children,
}: {
  icone: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <li className="inline-flex items-center gap-1 rounded-sm bg-surface-subtle px-2.5 py-1 text-ink-body">
      <span aria-hidden>{icone}</span>
      {children}
    </li>
  );
}
