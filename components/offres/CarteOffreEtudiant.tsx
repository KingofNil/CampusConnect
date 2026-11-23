import { CalendarDays, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { BadgeContrat } from "@/components/OffreCard";
import type { Entreprise } from "@/lib/entreprises";
import { formaterDate, joursRestants, type Offre } from "@/lib/offres";

// Carte d'offre en lecture seule pour la page étudiant : pas de bouton de modification.
export default function CarteOffreEtudiant({
  offre,
  entreprise,
}: {
  offre: Offre;
  entreprise?: Entreprise;
}) {
  const jours = joursRestants(offre);

  return (
    <article className="rounded-lg border border-line bg-surface p-5 transition hover:-translate-y-px hover:border-line-strong hover:shadow-hover">
      <div className="flex items-start gap-3">
        <div
          aria-hidden
          className="flex size-11 shrink-0 items-center justify-center rounded-md bg-plum-soft font-display text-title text-plum"
        >
          {(entreprise?.nom ?? "?").charAt(0)}
        </div>
        <div className="min-w-0">
          <h3 className="text-title font-semibold text-ink">{offre.titre}</h3>
          <p className="mt-0.5 text-caption font-medium text-ink-muted">
            {entreprise ? `${entreprise.nom} · ${entreprise.secteur}` : "Entreprise inconnue"}
          </p>
        </div>
      </div>

      <ul className="mt-4 flex flex-wrap gap-2 text-caption font-medium">
        <li>
          <BadgeContrat contrat={offre.type} />
        </li>
        {entreprise && (
          <Etiquette icone={<MapPin size={14} />}>{entreprise.ville}</Etiquette>
        )}
        <Etiquette icone={<CalendarDays size={14} />}>
          {offre.date_limite === 0
            ? "Sans date limite"
            : jours !== null && jours <= 7
              ? jours === 0
                ? "Dernier jour pour postuler"
                : `Plus que ${jours} j pour postuler`
              : `Jusqu'au ${formaterDate(offre.date_limite)}`}
        </Etiquette>
      </ul>

      <p className="mt-4 text-small text-ink-body">{offre.description}</p>

      {entreprise && (
        <div className="mt-4 border-t border-line pt-4">
          <p className="text-overline font-semibold uppercase text-ink-muted">Contact</p>
          <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-small font-medium">
            <Contact icone={<Mail size={16} />} href={`mailto:${entreprise.mail}`}>
              {entreprise.mail}
            </Contact>
            <Contact
              icone={<Phone size={16} />}
              href={`tel:${entreprise.telephone.replace(/[\s.-]/g, "")}`}
            >
              {entreprise.telephone}
            </Contact>
            {entreprise.site_web && (
              <Contact icone={<ExternalLink size={16} />} href={entreprise.site_web} externe>
                {entreprise.site_web.replace(/^https?:\/\//, "")}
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
