"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CircleAlert, Info, TriangleAlert } from "lucide-react";
import { messageErreur } from "@/lib/api/client";
import { creerOffre, modifierOffre } from "@/lib/api/offres";
import type { Entreprise } from "@/lib/entreprises";
import { definirFlash } from "@/lib/flash";
import {
  estExpiree,
  jourLimite,
  typesOffre,
  type Offre,
  type OffreInput,
  type StatutOffre,
  type TypeOffre,
} from "@/lib/offres";

type Valeurs = {
  titre: string;
  type: TypeOffre | "";
  statut: StatutOffre;
  sansDateLimite: boolean;
  dateLimite: string;
  description: string;
  entrepriseId: string;
};
type Champ = "titre" | "type" | "dateLimite" | "description" | "entrepriseId";
type Erreurs = Partial<Record<Champ, string>>;

function valeursInitiales(offre?: Offre, entrepriseIdInitial?: number): Valeurs {
  if (!offre)
    return {
      titre: "",
      type: "",
      statut: "ouverte",
      sansDateLimite: false,
      dateLimite: "",
      description: "",
      entrepriseId: entrepriseIdInitial ? String(entrepriseIdInitial) : "",
    };
  return {
    titre: offre.titre,
    type: offre.type,
    statut: offre.statut,
    sansDateLimite: offre.dateLimite === null,
    dateLimite: jourLimite(offre) ?? "",
    description: offre.description ?? "",
    entrepriseId: String(offre.entrepriseId),
  };
}

function valider(v: Valeurs): Erreurs {
  const e: Erreurs = {};
  if (!v.titre.trim()) e.titre = "Le titre de l'offre est obligatoire.";
  if (!v.type) e.type = "Choisis le type de contrat.";
  if (!v.entrepriseId) e.entrepriseId = "Choisis l'entreprise qui propose l'offre.";
  if (!v.sansDateLimite && !/^\d{4}-\d{2}-\d{2}$/.test(v.dateLimite))
    e.dateLimite = "Choisis une date limite ou coche « Sans date limite ».";
  return e;
}

function versInput(v: Valeurs): OffreInput {
  return {
    titre: v.titre.trim(),
    type: v.type as TypeOffre,
    statut: v.statut,
    dateLimite: v.sansDateLimite ? null : v.dateLimite,
    description: v.description.trim() || null,
    entrepriseId: Number(v.entrepriseId),
  };
}

type Props = {
  // École : choix libre de l'entreprise, offre validée directement.
  // Entreprise : sa fiche est imposée, l'offre part en validation à l'école.
  espace?: "ecole" | "entreprise";
  // Création : entreprise présélectionnée (lien « + Offre » du tableau de bord).
  entrepriseIdInitial?: number;
  entreprises: Entreprise[];
  // Absent : création. Présent : modification de cette offre.
  offre?: Offre;
};

export default function OffreForm({
  entreprises,
  offre,
  entrepriseIdInitial,
  espace = "ecole",
}: Props) {
  const router = useRouter();
  const modification = !!offre;
  const retour = espace === "ecole" ? "/gestion/offre" : "/entreprise";

  // Entreprise qui modifie une offre publiée ayant déjà une demande en attente :
  // on repart de cette demande (elle sera remplacée).
  const demandeEnCours =
    espace === "entreprise" && offre?.demande?.etat === "en_attente" ? offre.demande : null;
  const base = offre && demandeEnCours ? { ...offre, ...demandeEnCours, id: offre.id } : offre;
  // Modifier une offre publiée crée une demande : la version actuelle reste en ligne.
  const publiee = espace === "entreprise" && offre?.validation === "validee";

  const [valeurs, setValeurs] = useState<Valeurs>(() =>
    valeursInitiales(
      base,
      // Seulement si l'entreprise existe encore.
      entreprises.some((e) => e.id === entrepriseIdInitial) ? entrepriseIdInitial : undefined,
    ),
  );
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [erreurApi, setErreurApi] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  const expiree =
    !valeurs.sansDateLimite &&
    valeurs.dateLimite !== "" &&
    estExpiree({ dateLimite: valeurs.dateLimite });

  function changer<K extends keyof Valeurs>(champ: K, valeur: Valeurs[K]) {
    setValeurs((v) => ({ ...v, [champ]: valeur }));
    if (champ in erreurs) setErreurs((e) => ({ ...e, [champ]: undefined }));
  }

  async function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nouvelles = valider(valeurs);
    setErreurs(nouvelles);
    setErreurApi(null);

    const premiere = Object.keys(nouvelles)[0];
    if (premiere) {
      document.getElementById(`offre-${premiere}`)?.focus();
      return;
    }

    setEnvoi(true);
    try {
      const data = versInput(valeurs);
      const resultat = offre ? await modifierOffre(offre.id, data) : await creerOffre(data);
      definirFlash(
        espace === "entreprise"
          ? publiee
            ? `Ta modification de « ${resultat.titre} » a été envoyée à l'école. La version actuelle reste en ligne en attendant.`
            : `« ${resultat.titre} » a été envoyée à l'école : elle sera visible des étudiants après validation.`
          : `« ${resultat.titre} » a été ${modification ? "modifiée" : "ajoutée"}.`,
      );
      router.push(retour);
    } catch (err) {
      setErreurApi(messageErreur(err));
      setEnvoi(false);
    }
  }

  const classeChamp = (champ: Champ) =>
    `mt-1 block min-h-11 w-full rounded-md border bg-surface px-3 text-body text-ink placeholder:text-ink-placeholder ${
      erreurs[champ] ? "border-danger" : "border-line-strong"
    }`;
  const aria = (champ: Champ) => ({
    id: `offre-${champ}`,
    "aria-invalid": !!erreurs[champ],
    "aria-describedby": erreurs[champ] ? `offre-${champ}-erreur` : undefined,
  });

  return (
    <form
      onSubmit={envoyer}
      noValidate
      className="rounded-lg border border-line bg-surface p-5 sm:p-8"
    >
      {erreurApi && (
        <p
          role="alert"
          className="mb-6 flex items-center gap-2 rounded-md bg-danger-soft px-3 py-2 text-small font-medium text-danger"
        >
          <CircleAlert size={16} aria-hidden />
          Erreur : {erreurApi}
        </p>
      )}
      {espace === "entreprise" && (
        <p className="mb-6 flex items-center gap-2 rounded-md bg-plum-soft px-3 py-2 text-small font-medium text-plum">
          <Info size={16} aria-hidden />
          {publiee
            ? demandeEnCours
              ? "Tu modifies ta demande en attente. La version actuelle de l'offre reste en ligne jusqu'à la validation."
              : "Cette offre est en ligne : ta modification sera publiée après validation par l'école. En attendant, la version actuelle reste visible."
            : "L'offre sera visible des étudiants une fois validée par l'école."}
        </p>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <Label champ="titre" obligatoire>
            Titre
          </Label>
          <input
            {...aria("titre")}
            value={valeurs.titre}
            onChange={(e) => changer("titre", e.target.value)}
            placeholder="Développeur·se web full-stack"
            className={classeChamp("titre")}
          />
          <MessageErreur champ="titre" erreur={erreurs.titre} />
        </div>

        <div>
          <Label champ="entrepriseId" obligatoire>
            Entreprise
          </Label>
          <select
            {...aria("entrepriseId")}
            value={valeurs.entrepriseId}
            onChange={(e) => changer("entrepriseId", e.target.value)}
            className={classeChamp("entrepriseId")}
          >
            {espace === "ecole" && <option value="">Choisir une entreprise</option>}
            {entreprises.map((e) => (
              <option key={e.id} value={e.id}>
                {e.ville ? `${e.nom} (${e.ville})` : e.nom}
              </option>
            ))}
          </select>
          <MessageErreur champ="entrepriseId" erreur={erreurs.entrepriseId} />
        </div>

        <div>
          <Label champ="type" obligatoire>
            Type de contrat
          </Label>
          <select
            {...aria("type")}
            value={valeurs.type}
            onChange={(e) => changer("type", e.target.value as TypeOffre | "")}
            className={classeChamp("type")}
          >
            <option value="">Choisir un type</option>
            {typesOffre.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <MessageErreur champ="type" erreur={erreurs.type} />
        </div>

        <div>
          <Label champ="dateLimite" obligatoire={!valeurs.sansDateLimite}>
            Date limite
          </Label>
          <input
            {...aria("dateLimite")}
            type="date"
            value={valeurs.dateLimite}
            disabled={valeurs.sansDateLimite}
            onChange={(e) => changer("dateLimite", e.target.value)}
            className={`${classeChamp("dateLimite")} disabled:bg-surface-subtle disabled:text-ink-placeholder`}
          />
          <label className="mt-1 flex min-h-11 cursor-pointer items-center gap-3 text-body text-ink-body">
            <input
              type="checkbox"
              checked={valeurs.sansDateLimite}
              onChange={(e) => {
                changer("sansDateLimite", e.target.checked);
                setErreurs((er) => ({ ...er, dateLimite: undefined }));
              }}
              className="size-4 accent-plum"
            />
            Sans date limite
          </label>
          <MessageErreur champ="dateLimite" erreur={erreurs.dateLimite} />
        </div>

        <fieldset>
          <legend className="text-small font-semibold text-ink">Statut</legend>
          <div className="mt-1 space-y-1">
            {(["ouverte", "clôturée"] as StatutOffre[]).map((s) => (
              <label
                key={s}
                className="flex min-h-11 cursor-pointer items-center gap-3 text-body text-ink-body"
              >
                <input
                  type="radio"
                  name="statut"
                  value={s}
                  checked={(expiree ? "clôturée" : valeurs.statut) === s}
                  disabled={expiree}
                  onChange={() => changer("statut", s)}
                  className="size-4 accent-plum"
                />
                {s === "ouverte" ? "Ouverte" : "Clôturée"}
              </label>
            ))}
          </div>
          {expiree && (
            <p className="mt-1 flex items-center gap-1 text-caption font-medium text-warning">
              <TriangleAlert size={14} aria-hidden />
              Date limite passée : l&apos;offre sera clôturée.
            </p>
          )}
        </fieldset>

        <div className="md:col-span-2">
          <Label champ="description">
            Description
          </Label>
          <textarea
            {...aria("description")}
            value={valeurs.description}
            onChange={(e) => changer("description", e.target.value)}
            rows={6}
            placeholder="Missions, environnement technique, profil recherché…"
            className={`${classeChamp("description")} py-2`}
          />
          <MessageErreur champ="description" erreur={erreurs.description} />
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-line pt-5">
        <button
          type="submit"
          disabled={envoi}
          className="min-h-11 rounded-md bg-plum px-5 font-semibold text-surface hover:bg-plum-strong disabled:cursor-wait disabled:opacity-70"
        >
          {envoi
            ? "Enregistrement…"
            : modification
              ? espace === "entreprise"
                ? "Envoyer les modifications"
                : "Enregistrer les modifications"
              : espace === "entreprise"
                ? "Envoyer l'offre à l'école"
                : "Ajouter l'offre"}
        </button>
        <Link
          href={retour}
          className="inline-flex min-h-11 items-center rounded-md px-5 font-semibold text-plum hover:bg-surface-subtle"
        >
          Annuler
        </Link>
      </div>
    </form>
  );
}

function Label({
  champ,
  obligatoire,
  children,
}: {
  champ: Champ;
  obligatoire?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label htmlFor={`offre-${champ}`} className="text-small font-semibold text-ink">
      {children}{" "}
      <span className="font-normal text-ink-muted">
        {obligatoire ? "(obligatoire)" : "(facultatif)"}
      </span>
    </label>
  );
}

function MessageErreur({ champ, erreur }: { champ: Champ; erreur?: string }) {
  if (!erreur) return null;
  return (
    <p
      id={`offre-${champ}-erreur`}
      className="mt-1 flex items-center gap-1 text-caption font-medium text-danger"
    >
      <CircleAlert size={14} aria-hidden />
      Erreur : {erreur}
    </p>
  );
}
