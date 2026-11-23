"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CircleAlert, TriangleAlert } from "lucide-react";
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

function versInput(v: Valeurs, auteurId: number | null): OffreInput {
  return {
    titre: v.titre.trim(),
    type: v.type as TypeOffre,
    statut: v.statut,
    dateLimite: v.sansDateLimite ? null : v.dateLimite,
    description: v.description.trim() || null,
    entrepriseId: Number(v.entrepriseId),
    auteurId,
  };
}

type Props = {
  // Création : entreprise présélectionnée (lien « + Offre » du tableau de bord).
  entrepriseIdInitial?: number;
  entreprises: Entreprise[];
  // Utilisateur connecté : enregistré comme auteur à la création.
  auteurId: number | null;
  // Absent : création. Présent : modification de cette offre.
  offre?: Offre;
};

export default function OffreForm({
  entreprises,
  auteurId,
  offre,
  entrepriseIdInitial,
}: Props) {
  const router = useRouter();
  const modification = !!offre;

  const [valeurs, setValeurs] = useState<Valeurs>(() =>
    valeursInitiales(
      offre,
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
      // En modification, on garde l'auteur d'origine.
      const data = versInput(valeurs, offre ? offre.auteurId : auteurId);
      const resultat = offre ? await modifierOffre(offre.id, data) : await creerOffre(data);
      definirFlash(`« ${resultat.titre} » a été ${modification ? "modifiée" : "ajoutée"}.`);
      router.push("/gestion/offre");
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
            <option value="">Choisir une entreprise</option>
            {entreprises.map((e) => (
              <option key={e.id} value={e.id}>
                {e.nom} ({e.ville})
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
              ? "Enregistrer les modifications"
              : "Ajouter l'offre"}
        </button>
        <Link
          href="/gestion/offre"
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
