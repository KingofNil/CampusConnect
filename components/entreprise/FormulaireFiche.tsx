"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CircleAlert, Info } from "lucide-react";
import ChampLogo from "@/components/ChampLogo";
import { ApiError, messageErreur } from "@/lib/api/client";
import { recupererEntreprise } from "@/lib/api/entreprises";
import { listerModifications, proposerModification } from "@/lib/api/modifications";
import {
  CHAMPS_ENTREPRISE,
  libellesChampEntreprise,
  secteursSuggeres,
  type EntrepriseInput,
} from "@/lib/entreprises";
import { definirFlash } from "@/lib/flash";
import { validerEntreprise, type Erreurs } from "@/lib/validation";

type Champ = (typeof CHAMPS_ENTREPRISE)[number];
type Valeurs = Record<Champ, string>;

// Espace entreprise : proposer une nouvelle version de sa fiche (et de son logo).
// Rien n'est publié avant la validation par l'école.
export default function FormulaireFiche({ entrepriseId }: { entrepriseId: number }) {
  const router = useRouter();
  const [valeurs, setValeurs] = useState<Valeurs | null>(null);
  const [logoActuel, setLogoActuel] = useState<string | null>(null);
  const [logo, setLogo] = useState<File | null>(null);
  const [enAttente, setEnAttente] = useState(false);
  const [erreurs, setErreurs] = useState<Erreurs<Champ | "logo">>({});
  const [erreurApi, setErreurApi] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  // Pré-remplit avec la demande en attente s'il y en a une, sinon avec la fiche publiée.
  useEffect(() => {
    let actif = true;
    Promise.all([recupererEntreprise(entrepriseId), listerModifications()])
      .then(([fiche, modifs]) => {
        if (!actif) return;
        const attente = modifs.find((m) => m.statut === "en_attente");
        const source = attente ?? fiche;
        setValeurs(
          Object.fromEntries(CHAMPS_ENTREPRISE.map((c) => [c, source[c] ?? ""])) as Valeurs,
        );
        setLogoActuel(attente?.logoUrl ?? fiche.logoUrl);
        setEnAttente(!!attente);
      })
      .catch((err) => actif && setErreurApi(messageErreur(err)));
    return () => {
      actif = false;
    };
  }, [entrepriseId]);

  async function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!valeurs) return;
    const data: EntrepriseInput = {
      nom: valeurs.nom.trim(),
      secteur: valeurs.secteur.trim() || null,
      ville: valeurs.ville.trim() || null,
      siteWeb: valeurs.siteWeb.trim() || null,
      email: valeurs.email.trim() || null,
      tel: valeurs.tel.trim() || null,
    };
    const nouvelles = validerEntreprise(data);
    setErreurs(nouvelles);
    setErreurApi(null);
    const premiere = Object.keys(nouvelles)[0];
    if (premiere) {
      document.getElementById(`fiche-${premiere}`)?.focus();
      return;
    }
    setEnvoi(true);
    try {
      await proposerModification(data, logo);
      definirFlash("Ta modification a été envoyée à l'école. Elle sera publiée après validation.");
      router.push("/entreprise");
    } catch (err) {
      if (err instanceof ApiError && err.champs) setErreurs(err.champs as Erreurs<Champ | "logo">);
      setErreurApi(messageErreur(err));
      setEnvoi(false);
    }
  }

  if (!valeurs)
    return erreurApi ? (
      <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-small font-medium text-danger">
        Erreur : {erreurApi}
      </p>
    ) : (
      <p className="rounded-lg border border-line bg-surface p-10 text-center text-small text-ink-muted">
        Chargement de la fiche…
      </p>
    );

  return (
    <form onSubmit={envoyer} noValidate className="rounded-lg border border-line bg-surface p-5 sm:p-8">
      <p className="mb-6 flex items-center gap-2 rounded-md bg-plum-soft px-3 py-2 text-small font-medium text-plum">
        <Info size={16} aria-hidden className="shrink-0" />
        {enAttente
          ? "Tu modifies ta demande en attente : elle remplacera la précédente."
          : "Tes changements seront publiés après validation par l'école."}
      </p>
      {erreurApi && (
        <p
          role="alert"
          className="mb-6 flex items-center gap-2 rounded-md bg-danger-soft px-3 py-2 text-small font-medium text-danger"
        >
          <CircleAlert size={16} aria-hidden />
          Erreur : {erreurApi}
        </p>
      )}

      <div className="mb-6">
        <ChampLogo logoActuel={logoActuel} onChange={setLogo} erreurServeur={erreurs.logo} />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {CHAMPS_ENTREPRISE.map((c) => (
          <div key={c}>
            <label htmlFor={`fiche-${c}`} className="text-small font-semibold text-ink">
              {libellesChampEntreprise[c]}{" "}
              <span className="font-normal text-ink-muted">
                {c === "nom" ? "(obligatoire)" : "(facultatif)"}
              </span>
            </label>
            <input
              id={`fiche-${c}`}
              value={valeurs[c]}
              onChange={(e) => {
                setValeurs((v) => (v ? { ...v, [c]: e.target.value } : v));
                if (erreurs[c]) setErreurs((er) => ({ ...er, [c]: undefined }));
              }}
              type={c === "email" ? "email" : c === "siteWeb" ? "url" : c === "tel" ? "tel" : "text"}
              list={c === "secteur" ? "fiche-secteurs" : undefined}
              aria-invalid={!!erreurs[c]}
              aria-describedby={erreurs[c] ? `fiche-${c}-erreur` : undefined}
              className={`mt-1 block min-h-11 w-full rounded-md border bg-surface px-3 text-body text-ink ${
                erreurs[c] ? "border-danger" : "border-line-strong"
              }`}
            />
            {erreurs[c] && (
              <p
                id={`fiche-${c}-erreur`}
                className="mt-1 flex items-center gap-1 text-caption font-medium text-danger"
              >
                <CircleAlert size={14} aria-hidden />
                Erreur : {erreurs[c]}
              </p>
            )}
          </div>
        ))}
        <datalist id="fiche-secteurs">
          {secteursSuggeres.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-line pt-5">
        <button
          type="submit"
          disabled={envoi}
          className="min-h-11 rounded-md bg-plum px-5 font-semibold text-surface hover:bg-plum-strong disabled:cursor-wait disabled:opacity-70"
        >
          {envoi ? "Envoi…" : "Envoyer à l'école pour validation"}
        </button>
        <Link
          href="/entreprise"
          className="inline-flex min-h-11 items-center rounded-md px-5 font-semibold text-plum hover:bg-surface-subtle"
        >
          Annuler
        </Link>
      </div>
    </form>
  );
}
