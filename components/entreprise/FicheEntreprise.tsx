"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CircleAlert,
  CircleCheck,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Pencil,
  Phone,
} from "lucide-react";
import LogoEntreprise from "@/components/LogoEntreprise";
import { messageErreur } from "@/lib/api/client";
import { recupererEntreprise } from "@/lib/api/entreprises";
import { listerModifications } from "@/lib/api/modifications";
import type { Entreprise, ModificationEntreprise } from "@/lib/entreprises";
import { formaterDate } from "@/lib/offres";

// Espace entreprise : la fiche publiée + l'état de la dernière demande de modification.
export default function FicheEntreprise({ entrepriseId }: { entrepriseId: number }) {
  const [fiche, setFiche] = useState<Entreprise | null>(null);
  const [derniere, setDerniere] = useState<ModificationEntreprise | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    let actif = true;
    Promise.all([recupererEntreprise(entrepriseId), listerModifications()])
      .then(([e, modifs]) => {
        if (!actif) return;
        setFiche(e);
        setDerniere(modifs[0] ?? null); // la plus récente
      })
      .catch((err) => actif && setErreur(messageErreur(err)));
    return () => {
      actif = false;
    };
  }, [entrepriseId]);

  if (erreur)
    return (
      <p
        role="alert"
        className="flex items-center gap-2 rounded-md bg-danger-soft px-3 py-2 text-small font-medium text-danger"
      >
        <CircleAlert size={16} aria-hidden />
        Erreur : {erreur}
      </p>
    );

  if (!fiche)
    return (
      <p className="rounded-lg border border-line bg-surface p-10 text-center text-small text-ink-muted">
        Chargement de la fiche…
      </p>
    );

  const enAttente = derniere?.statut === "en_attente";

  return (
    <section
      aria-labelledby="titre-fiche"
      className="rounded-lg border border-line bg-surface p-5 sm:p-8"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <LogoEntreprise entreprise={fiche} taille="lg" />
          <div className="min-w-0">
            <p className="text-overline font-semibold uppercase text-ink-muted">Fiche publiée</p>
            <h2 id="titre-fiche" className="mt-1 font-display text-h2 font-bold text-ink">
              {fiche.nom}
            </h2>
            <p className="mt-0.5 text-small text-ink-muted">
              {fiche.secteur ?? "Secteur non renseigné"}
            </p>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-small font-medium text-ink-body">
              {fiche.ville && <Info icone={<MapPin size={16} />}>{fiche.ville}</Info>}
              {fiche.email && <Info icone={<Mail size={16} />}>{fiche.email}</Info>}
              {fiche.tel && <Info icone={<Phone size={16} />}>{fiche.tel}</Info>}
              {fiche.siteWeb && (
                <Info icone={<ExternalLink size={16} />}>
                  {fiche.siteWeb.replace(/^https?:\/\//, "")}
                </Info>
              )}
            </ul>
          </div>
        </div>
        <Link
          href="/entreprise/fiche"
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md border border-line-strong px-4 text-small font-semibold text-plum hover:bg-surface-subtle"
        >
          <Pencil size={16} aria-hidden />
          {enAttente ? "Modifier ma demande" : "Proposer une modification"}
        </Link>
      </div>

      {derniere && (
        <div className="mt-5 border-t border-line pt-4">
          {derniere.statut === "en_attente" && (
            <p className="flex items-center gap-2 rounded-md bg-warning-soft px-3 py-2 text-small font-medium text-warning">
              <Clock size={16} aria-hidden />
              Modification envoyée le {formaterDate(derniere.createdAt)} : en attente de
              validation par l&apos;école.
            </p>
          )}
          {derniere.statut === "validee" && (
            <p className="flex items-center gap-2 rounded-md bg-success-soft px-3 py-2 text-small font-medium text-success">
              <CircleCheck size={16} aria-hidden />
              Ta dernière modification a été validée
              {derniere.traiteeLe ? ` le ${formaterDate(derniere.traiteeLe)}` : ""}.
            </p>
          )}
          {derniere.statut === "refusee" && (
            <p className="flex items-start gap-2 rounded-md bg-danger-soft px-3 py-2 text-small font-medium text-danger">
              <CircleAlert size={16} aria-hidden className="mt-0.5 shrink-0" />
              <span>
                Ta dernière modification a été refusée
                {derniere.motifRefus ? ` : ${derniere.motifRefus}` : "."}
              </span>
            </p>
          )}
        </div>
      )}
    </section>
  );
}

function Info({ icone, children }: { icone: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="inline-flex min-w-0 items-center gap-2">
      <span aria-hidden className="shrink-0 text-ink-muted">
        {icone}
      </span>
      <span className="truncate">{children}</span>
    </li>
  );
}
