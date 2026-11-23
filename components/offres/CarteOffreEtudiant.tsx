import { Bookmark, CalendarDays, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import BadgeContrat from "@/components/BadgeContrat";
import LogoEntreprise from "@/components/LogoEntreprise";
import type { Entreprise } from "@/lib/entreprises";
import { formaterDate, joursRestants, statutEffectif, type Offre } from "@/lib/offres";

// Carte d'offre pour la page étudiant : pas de modification, seulement le marque-page (favori).
export default function CarteOffreEtudiant({
  offre,
  entreprise,
  favori,
  onFavori,
}: {
  offre: Offre;
  entreprise?: Entreprise;
  favori?: boolean; // undefined : pas de favoris pour ce compte
  onFavori?: () => void;
}) {
  const jours = joursRestants(offre);
  const cloturee = statutEffectif(offre) === "clôturée";

  return (
    <article className="rounded-lg border border-line bg-surface p-5 transition hover:-translate-y-px hover:border-line-strong hover:shadow-hover">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <LogoEntreprise entreprise={entreprise} />
          <div className="min-w-0">
            <h3 className="text-title font-semibold text-ink">{offre.titre}</h3>
            <p className="mt-0.5 text-caption font-medium text-ink-muted">
              {entreprise
                ? [entreprise.nom, entreprise.secteur].filter(Boolean).join(" · ")
                : "Entreprise inconnue"}
            </p>
          </div>
        </div>
        {onFavori && (
          <button
            type="button"
            onClick={onFavori}
            aria-pressed={favori}
            aria-label={favori ? `Retirer « ${offre.titre} » de mes favoris` : `Ajouter « ${offre.titre} » à mes favoris`}
            title={favori ? "Retirer de mes favoris" : "Ajouter à mes favoris"}
            className="-m-2 flex size-11 shrink-0 items-center justify-center rounded-md text-ink-muted hover:bg-surface-subtle"
          >
            <Bookmark size={20} strokeWidth={2} className={favori ? "fill-coral text-coral" : ""} />
          </button>
        )}
      </div>

      <ul className="mt-4 flex flex-wrap gap-2 text-caption font-medium">
        <li>
          <BadgeContrat contrat={offre.type} />
        </li>
        {entreprise?.ville && (
          <Etiquette icone={<MapPin size={14} />}>{entreprise.ville}</Etiquette>
        )}
        {cloturee && (
          <li className="rounded-sm bg-surface-subtle px-2.5 py-1 text-ink-muted">Clôturée</li>
        )}
        <Etiquette icone={<CalendarDays size={14} />}>
          {offre.dateLimite === null
            ? "Sans date limite"
            : jours !== null && jours <= 7
              ? jours === 0
                ? "Dernier jour pour postuler"
                : `Plus que ${jours} j pour postuler`
              : `Jusqu'au ${formaterDate(offre.dateLimite)}`}
        </Etiquette>
      </ul>

      {offre.description && (
        <p className="mt-4 text-small text-ink-body">{offre.description}</p>
      )}

      {entreprise && (entreprise.email || entreprise.tel || entreprise.siteWeb) && (
        <div className="mt-4 border-t border-line pt-4">
          <p className="text-overline font-semibold uppercase text-ink-muted">Contact</p>
          <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-small font-medium">
            {entreprise.email && (
              <Contact icone={<Mail size={16} />} href={`mailto:${entreprise.email}`}>
                {entreprise.email}
              </Contact>
            )}
            {entreprise.tel && (
              <Contact
                icone={<Phone size={16} />}
                href={`tel:${entreprise.tel.replace(/[\s.-]/g, "")}`}
              >
                {entreprise.tel}
              </Contact>
            )}
            {entreprise.siteWeb && (
              <Contact icone={<ExternalLink size={16} />} href={entreprise.siteWeb} externe>
                {entreprise.siteWeb.replace(/^https?:\/\//, "")}
              </Contact>
            )}
          </ul>
        </div>
      )}
    </article>
  );
}

function Etiquette({ icone, children }: { icone: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="inline-flex items-center gap-1 rounded-sm bg-surface-subtle px-2.5 py-1 text-ink-body">
      <span aria-hidden>{icone}</span>
      {children}
    </li>
  );
}

function Contact({
  icone,
  href,
  externe,
  children,
}: {
  icone: React.ReactNode;
  href: string;
  externe?: boolean;
  children: React.ReactNode;
}) {
  return (
    <li className="min-w-0">
      <a
        href={href}
        {...(externe ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        className="inline-flex min-h-11 max-w-full items-center gap-2 text-plum hover:underline"
      >
        <span aria-hidden className="shrink-0">
          {icone}
        </span>
        <span className="truncate">{children}</span>
      </a>
    </li>
  );
}
