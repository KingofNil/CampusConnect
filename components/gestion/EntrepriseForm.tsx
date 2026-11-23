"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CircleAlert } from "lucide-react";
import ChampLogo from "@/components/ChampLogo";
import { creerEntreprise, envoyerLogo, modifierEntreprise } from "@/lib/api/entreprises";
import { definirFlash } from "@/lib/flash";
import {
  secteursSuggeres,
  type Entreprise,
  type EntrepriseInput,
} from "@/lib/entreprises";

type Champ = keyof EntrepriseInput;
type Valeurs = Record<Champ, string>;
type Erreurs = Partial<Record<Champ, string>>;

const vide: Valeurs = {
  nom: "",
  secteur: "",
  ville: "",
  siteWeb: "",
  email: "",
  tel: "",
};

// Seul le nom est obligatoire (table ENTREPRISE) ; les autres champs sont vérifiés s'ils sont remplis.
function valider(v: Valeurs): Erreurs {
  const e: Erreurs = {};
  if (!v.nom.trim()) e.nom = "Le nom de l'entreprise est obligatoire.";
  if (v.siteWeb.trim() && !/^https?:\/\/\S+\.\S+$/.test(v.siteWeb.trim()))
    e.siteWeb = "Saisis une URL complète, par exemple https://entreprise.fr.";
  if (v.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim()))
    e.email = "Saisis un mail valide, par exemple contact@entreprise.fr.";
  if (v.tel.trim() && !/^(\+33\s?|0)[1-9]([\s.-]?\d{2}){4}$/.test(v.tel.trim()))
    e.tel = "Saisis un numéro à 10 chiffres, par exemple 03 20 12 34 56.";
  return e;
}

// Champ vide → null, pour respecter « facultatif » côté base.
const ouNull = (texte: string) => texte.trim() || null;

function versInput(v: Valeurs): EntrepriseInput {
  return {
    nom: v.nom.trim(),
    secteur: ouNull(v.secteur),
    ville: ouNull(v.ville),
    siteWeb: ouNull(v.siteWeb),
    email: ouNull(v.email),
    tel: ouNull(v.tel),
  };
}

function versValeurs(e: Entreprise): Valeurs {
  return {
    nom: e.nom,
    secteur: e.secteur ?? "",
    ville: e.ville ?? "",
    siteWeb: e.siteWeb ?? "",
    email: e.email ?? "",
    tel: e.tel ?? "",
  };
}

type Props = {
  // Absent : création. Présent : modification de cette fiche.
  entreprise?: Entreprise;
};

export default function EntrepriseForm({ entreprise }: Props) {
  const router = useRouter();
  const modification = !!entreprise;

  const [valeurs, setValeurs] = useState<Valeurs>(
    entreprise ? versValeurs(entreprise) : vide,
  );
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [erreurApi, setErreurApi] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const [logo, setLogo] = useState<File | null>(null);

  function changer(champ: Champ, valeur: string) {
    setValeurs((v) => ({ ...v, [champ]: valeur }));
    if (erreurs[champ]) setErreurs((e) => ({ ...e, [champ]: undefined }));
  }

  async function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nouvelles = valider(valeurs);
    setErreurs(nouvelles);
    setErreurApi(null);

    const premiere = Object.keys(nouvelles)[0];
    if (premiere) {
      document.getElementById(`entreprise-${premiere}`)?.focus();
      return;
    }

    setEnvoi(true);
    try {
      const data = versInput(valeurs);
      const resultat = entreprise
        ? await modifierEntreprise(entreprise.id, data)
        : await creerEntreprise(data);
      // L'école publie le logo directement (une entreprise passe par une demande validée).
      if (logo) await envoyerLogo(resultat.id, logo);
      definirFlash(`« ${resultat.nom} » a été ${modification ? "modifiée" : "ajoutée"}.`);
      router.push("/gestion/entreprise");
    } catch (err) {
      setErreurApi(
        err instanceof Error ? err.message : "Une erreur inattendue est survenue.",
      );
      setEnvoi(false);
    }
  }

  const props = (champ: Champ) => ({
    id: `entreprise-${champ}`,
    name: champ,
    value: valeurs[champ],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => changer(champ, e.target.value),
    "aria-invalid": !!erreurs[champ],
    "aria-describedby": erreurs[champ] ? `entreprise-${champ}-erreur` : undefined,
    className: `mt-1 block min-h-11 w-full rounded-md border bg-surface px-3 text-body text-ink placeholder:text-ink-placeholder ${
      erreurs[champ] ? "border-danger" : "border-line-strong"
    }`,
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

      <div className="mb-6">
        <ChampLogo logoActuel={entreprise?.logoUrl ?? null} onChange={setLogo} />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Bloc champ="nom" label="Nom" obligatoire erreur={erreurs.nom}>
          <input {...props("nom")} placeholder="NordTech" autoComplete="organization" />
        </Bloc>

        <Bloc champ="secteur" label="Secteur" erreur={erreurs.secteur}>
          <input
            {...props("secteur")}
            list="secteurs-suggeres"
            placeholder="Informatique / ESN"
          />
          <datalist id="secteurs-suggeres">
            {secteursSuggeres.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </Bloc>

        <Bloc champ="ville" label="Ville" erreur={erreurs.ville}>
          <input {...props("ville")} placeholder="Lille" autoComplete="address-level2" />
        </Bloc>

        <Bloc champ="siteWeb" label="Site web" erreur={erreurs.siteWeb}>
          <input {...props("siteWeb")} type="url" placeholder="https://entreprise.fr" />
        </Bloc>

        <Bloc champ="email" label="Mail" erreur={erreurs.email}>
          <input
            {...props("email")}
            type="email"
            placeholder="contact@entreprise.fr"
            autoComplete="email"
          />
        </Bloc>

        <Bloc champ="tel" label="Téléphone" erreur={erreurs.tel}>
          <input
            {...props("tel")}
            type="tel"
            placeholder="03 20 12 34 56"
            autoComplete="tel"
          />
        </Bloc>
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
              : "Ajouter l'entreprise"}
        </button>
        <Link
          href="/gestion/entreprise"
          className="inline-flex min-h-11 items-center rounded-md px-5 font-semibold text-plum hover:bg-surface-subtle"
        >
          Annuler
        </Link>
      </div>
    </form>
  );
}

function Bloc({
  champ,
  label,
  obligatoire,
  erreur,
  children,
}: {
  champ: Champ;
  label: string;
  obligatoire?: boolean;
  erreur?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={`entreprise-${champ}`} className="text-small font-semibold text-ink">
        {label}{" "}
        <span className="font-normal text-ink-muted">
          {obligatoire ? "(obligatoire)" : "(facultatif)"}
        </span>
      </label>
      {children}
      {erreur && (
        <p
          id={`entreprise-${champ}-erreur`}
          className="mt-1 flex items-center gap-1 text-caption font-medium text-danger"
        >
          <CircleAlert size={14} aria-hidden />
          Erreur : {erreur}
        </p>
      )}
    </div>
  );
}
