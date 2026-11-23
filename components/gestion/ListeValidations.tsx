"use client";

import { useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  Check,
  CircleAlert,
  CircleCheck,
  Inbox,
  Pencil,
  Sparkles,
  X,
} from "lucide-react";
import BadgeContrat from "@/components/BadgeContrat";
import LogoEntreprise from "@/components/LogoEntreprise";
import { messageErreur } from "@/lib/api/client";
import { listerEntreprises } from "@/lib/api/entreprises";
import { listerModifications, traiterModification } from "@/lib/api/modifications";
import {
  listerDemandesOffres,
  listerOffres,
  traiterDemandeOffre,
  validerOffre,
} from "@/lib/api/offres";
import {
  CHAMPS_ENTREPRISE,
  libellesChampEntreprise,
  type Entreprise,
  type ModificationEntreprise,
} from "@/lib/entreprises";
import { formaterDate, type DemandeOffreAValider, type Offre } from "@/lib/offres";

type TypeDemande = "offre" | "modif-offre" | "fiche";
type Refus = { type: TypeDemande; id: number; titre: string };

// École : offres et modifications de fiche proposées par les entreprises, à valider ou refuser.
export default function ListeValidations() {
  const [offres, setOffres] = useState<Offre[] | null>(null); // nouvelles offres
  // Modifications d'offres déjà publiées.
  const [demandes, setDemandes] = useState<DemandeOffreAValider[]>([]);
  const [modifs, setModifs] = useState<ModificationEntreprise[]>([]);
  const [entreprises, setEntreprises] = useState<Map<number, Entreprise>>(new Map());
  const [erreur, setErreur] = useState<string | null>(null);
  const [succes, setSucces] = useState<string | null>(null);
  const [enCours, setEnCours] = useState<string | null>(null);
  const [refus, setRefus] = useState<Refus | null>(null);

  useEffect(() => {
    let actif = true;
    Promise.all([
      listerOffres({ validation: "en_attente" }),
      listerDemandesOffres(),
      listerModifications(),
      listerEntreprises(),
    ])
      .then(([o, d, m, e]) => {
        if (!actif) return;
        setOffres(o);
        setDemandes(d);
        setModifs(m);
        setEntreprises(new Map(e.map((x) => [x.id, x])));
      })
      .catch((err) => actif && setErreur(messageErreur(err)));
    return () => {
      actif = false;
    };
  }, []);

  async function decider(
    type: TypeDemande,
    id: number,
    titre: string,
    decision: "validee" | "refusee",
    motif?: string,
  ) {
    setEnCours(`${type}-${id}`);
    setErreur(null);
    setSucces(null);
    try {
      if (type === "offre") {
        await validerOffre(id, decision, motif);
        setOffres((l) => l?.filter((o) => o.id !== id) ?? null);
      } else if (type === "modif-offre") {
        await traiterDemandeOffre(id, decision, motif);
        setDemandes((l) => l.filter((d) => d.id !== id));
      } else {
        await traiterModification(id, decision, motif);
        setModifs((l) => l.filter((m) => m.id !== id));
        // La fiche validée a changé : on recharge les entreprises (nom, logo…).
        if (decision === "validee")
          setEntreprises(new Map((await listerEntreprises()).map((x) => [x.id, x])));
      }
      setSucces(`${titre} : ${decision === "validee" ? "validé" : "refusé"}.`);
      setRefus(null);
    } catch (err) {
      setErreur(messageErreur(err));
    } finally {
      setEnCours(null);
    }
  }

  if (offres === null)
    return erreur ? (
      <Message type="erreur" texte={erreur} />
    ) : (
      <p className="rounded-lg border border-line bg-surface p-10 text-center text-small text-ink-muted">
        Chargement des demandes…
      </p>
    );

  return (
    <div className="space-y-10">
      <div aria-live="polite" className="space-y-3">
        {succes && <Message type="succes" texte={succes} />}
        {erreur && <Message type="erreur" texte={erreur} />}
      </div>

      {/* Offres : nouvelles offres et modifications d'offres publiées */}
      <section aria-labelledby="titre-offres-attente">
        <h2 id="titre-offres-attente" className="mb-4 font-display text-h2 font-bold text-ink">
          Offres
          <span className="ml-2 text-body font-medium text-ink-muted">
            {offres.length + demandes.length}
          </span>
        </h2>
        {offres.length + demandes.length === 0 ? (
          <Vide texte="Aucune offre en attente de validation." />
        ) : (
          <ul className="space-y-3">
            {offres.map((o) => {
              const e = entreprises.get(o.entrepriseId);
              const titre = `Nouvelle offre « ${o.titre} »`;
              return (
                <li key={`n-${o.id}`} className="rounded-lg border border-line bg-surface p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <LogoEntreprise entreprise={e} />
                      <div className="min-w-0">
                        <BadgeDemande type="creation" />
                        <h3 className="mt-2 text-title font-semibold text-ink">{o.titre}</h3>
                        <p className="mt-0.5 text-caption font-medium text-ink-muted">
                          {e?.nom ?? "Entreprise inconnue"} · proposée le {formaterDate(o.createdAt)}
                        </p>
                        <ul className="mt-3 flex flex-wrap gap-2 text-caption font-medium">
                          <li>
                            <BadgeContrat contrat={o.type} />
                          </li>
                          <li className="inline-flex items-center gap-1 rounded-sm bg-surface-subtle px-2.5 py-1 text-ink-body">
                            <CalendarDays size={14} aria-hidden />
                            {o.dateLimite ? `Jusqu'au ${formaterDate(o.dateLimite)}` : "Sans date limite"}
                          </li>
                        </ul>
                        {o.description && (
                          <p className="mt-3 whitespace-pre-line text-small text-ink-body">
                            {o.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <Decision
                      nom={`la nouvelle offre « ${o.titre} »`}
                      enCours={enCours === `offre-${o.id}`}
                      onValider={() => decider("offre", o.id, titre, "validee")}
                      onRefuser={() => setRefus({ type: "offre", id: o.id, titre })}
                    />
                  </div>
                </li>
              );
            })}
            {demandes.map((d) => {
              const e = entreprises.get(d.actuelle.entrepriseId);
              const titre = `Modification de « ${d.actuelle.titre} »`;
              return (
                <li key={`m-${d.id}`} className="rounded-lg border border-line bg-surface p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <LogoEntreprise entreprise={e} />
                      <div className="min-w-0 flex-1">
                        <BadgeDemande type="modification" />
                        <h3 className="mt-2 text-title font-semibold text-ink">{d.actuelle.titre}</h3>
                        <p className="mt-0.5 text-caption font-medium text-ink-muted">
                          {e?.nom ?? "Entreprise inconnue"} · modification proposée le{" "}
                          {formaterDate(d.createdAt)}
                          {d.auteur ? ` par ${d.auteur}` : ""}
                        </p>
                        <p className="mt-2 text-small text-ink-muted">
                          La version actuelle reste en ligne jusqu&apos;à ta décision.
                        </p>
                        <ComparaisonOffre actuelle={d.actuelle} proposee={d} />
                      </div>
                    </div>
                    <Decision
                      nom={`la modification de « ${d.actuelle.titre} »`}
                      enCours={enCours === `modif-offre-${d.id}`}
                      onValider={() => decider("modif-offre", d.id, titre, "validee")}
                      onRefuser={() => setRefus({ type: "modif-offre", id: d.id, titre })}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Fiches */}
      <section aria-labelledby="titre-fiches-attente">
        <h2 id="titre-fiches-attente" className="mb-4 font-display text-h2 font-bold text-ink">
          Modifications de fiche
          <span className="ml-2 text-body font-medium text-ink-muted">{modifs.length}</span>
        </h2>
        {modifs.length === 0 ? (
          <Vide texte="Aucune modification de fiche en attente." />
        ) : (
          <ul className="space-y-3">
            {modifs.map((m) => {
              const actuelle = entreprises.get(m.entrepriseId);
              return (
                <li key={m.id} className="rounded-lg border border-line bg-surface p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-title font-semibold text-ink">
                        {actuelle?.nom ?? m.nom}
                      </h3>
                      <p className="mt-0.5 text-caption font-medium text-ink-muted">
                        Proposée le {formaterDate(m.createdAt)}
                        {m.auteur ? ` par ${m.auteur}` : ""}
                      </p>
                      <Comparaison actuelle={actuelle} proposee={m} />
                    </div>
                    <Decision
                      nom={`la fiche ${actuelle?.nom ?? m.nom}`}
                      enCours={enCours === `fiche-${m.id}`}
                      onValider={() =>
                        decider("fiche", m.id, `Fiche ${actuelle?.nom ?? m.nom}`, "validee")
                      }
                      onRefuser={() =>
                        setRefus({ type: "fiche", id: m.id, titre: `Fiche ${actuelle?.nom ?? m.nom}` })
                      }
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <DialogueRefus
        refus={refus}
        enCours={refus !== null && enCours === `${refus.type}-${refus.id}`}
        onFermer={() => setRefus(null)}
        onConfirmer={(motif) =>
          refus && decider(refus.type, refus.id, refus.titre, "refusee", motif)
        }
      />
    </div>
  );
}

// Distingue clairement une nouvelle offre d'une modification d'offre déjà publiée
// (libellé + icône + couleur).
function BadgeDemande({ type }: { type: "creation" | "modification" }) {
  return type === "creation" ? (
    <span className="inline-flex items-center gap-1 rounded-sm bg-plum-soft px-2.5 py-1 text-caption font-semibold text-plum">
      <Sparkles size={14} aria-hidden />
      Nouvelle offre
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-sm bg-coral-soft px-2.5 py-1 text-caption font-semibold text-coral-text">
      <Pencil size={14} aria-hidden />
      Modification d&apos;une offre publiée
    </span>
  );
}

const champsOffre = [
  { cle: "titre", libelle: "Titre" },
  { cle: "type", libelle: "Contrat" },
  { cle: "statut", libelle: "Statut" },
  { cle: "dateLimite", libelle: "Date limite" },
  { cle: "description", libelle: "Description" },
] as const;

type ChampOffre = (typeof champsOffre)[number]["cle"];

function valeurOffre(
  o: Pick<Offre, "titre" | "type" | "statut" | "dateLimite" | "description">,
  cle: ChampOffre,
): string {
  if (cle === "dateLimite") return o.dateLimite ? formaterDate(o.dateLimite) : "Sans date limite";
  if (cle === "statut") return o.statut === "ouverte" ? "Ouverte" : "Clôturée";
  return o[cle] ?? "—";
}

// Offre : « actuel → proposé », seuls les champs modifiés.
function ComparaisonOffre({
  actuelle,
  proposee,
}: {
  actuelle: Offre;
  proposee: DemandeOffreAValider;
}) {
  const changes = champsOffre.filter(
    (c) => valeurOffre(actuelle, c.cle) !== valeurOffre(proposee, c.cle),
  );
  if (changes.length === 0)
    return <p className="mt-3 text-small text-ink-muted">Aucun champ modifié.</p>;
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full min-w-[480px] text-left text-small">
        <thead>
          <tr className="text-overline font-semibold uppercase text-ink-muted">
            <th className="py-2 pr-4 font-semibold">Champ</th>
            <th className="py-2 pr-4 font-semibold">Actuel</th>
            <th className="py-2 font-semibold">Proposé</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {changes.map((c) => (
            <tr key={c.cle} className="align-top">
              <th scope="row" className="py-2 pr-4 font-semibold text-ink">
                {c.libelle}
              </th>
              <td className="whitespace-pre-line py-2 pr-4 text-ink-muted line-through">
                {valeurOffre(actuelle, c.cle)}
              </td>
              <td className="whitespace-pre-line py-2 font-medium text-ink">
                {valeurOffre(proposee, c.cle)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Fiche : « actuel → proposé » : seuls les champs modifiés sont mis en évidence.
function Comparaison({
  actuelle,
  proposee,
}: {
  actuelle?: Entreprise;
  proposee: ModificationEntreprise;
}) {
  const changes = CHAMPS_ENTREPRISE.filter((c) => (actuelle?.[c] ?? null) !== proposee[c]);
  return (
    <div className="mt-4 overflow-x-auto">
      {proposee.logoUrl && (
        <div className="mb-4 flex items-center gap-4 text-small">
          <span className="font-semibold text-ink">Logo</span>
          <LogoEntreprise entreprise={actuelle} taille="lg" />
          <span aria-hidden className="text-ink-muted">→</span>
          {/* eslint-disable-next-line @next/next/no-img-element -- logo proposé servi par l'API */}
          <img
            src={proposee.logoUrl}
            alt="Nouveau logo proposé"
            className="size-20 rounded-md border border-line bg-surface object-contain p-0.5"
          />
        </div>
      )}
      {changes.length === 0 ? (
        !proposee.logoUrl && <p className="text-small text-ink-muted">Aucun champ modifié.</p>
      ) : (
        <table className="w-full min-w-[480px] text-left text-small">
          <thead>
            <tr className="text-overline font-semibold uppercase text-ink-muted">
              <th className="py-2 pr-4 font-semibold">Champ</th>
              <th className="py-2 pr-4 font-semibold">Actuel</th>
              <th className="py-2 font-semibold">Proposé</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {changes.map((c) => (
              <tr key={c}>
                <th scope="row" className="py-2 pr-4 font-semibold text-ink">
                  {libellesChampEntreprise[c]}
                </th>
                <td className="py-2 pr-4 text-ink-muted line-through">{actuelle?.[c] ?? "—"}</td>
                <td className="py-2 font-medium text-ink">{proposee[c] ?? "— (vidé)"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function Decision({
  nom,
  enCours,
  onValider,
  onRefuser,
}: {
  nom: string;
  enCours: boolean;
  onValider: () => void;
  onRefuser: () => void;
}) {
  return (
    <div className="flex shrink-0 flex-wrap gap-2">
      <button
        type="button"
        onClick={onValider}
        disabled={enCours}
        aria-label={`Valider ${nom}`}
        className="inline-flex min-h-11 items-center gap-2 rounded-md bg-plum px-4 text-small font-semibold text-surface hover:bg-plum-strong disabled:cursor-wait disabled:opacity-70"
      >
        <Check size={16} aria-hidden />
        Valider
      </button>
      <button
        type="button"
        onClick={onRefuser}
        disabled={enCours}
        aria-label={`Refuser ${nom}`}
        className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line-strong px-4 text-small font-semibold text-danger hover:bg-danger-soft"
      >
        <X size={16} aria-hidden />
        Refuser
      </button>
    </div>
  );
}

// Refus : le motif est obligatoire, il est montré à l'entreprise.
function DialogueRefus({
  refus,
  enCours,
  onFermer,
  onConfirmer,
}: {
  refus: Refus | null;
  enCours: boolean;
  onFermer: () => void;
  onConfirmer: (motif: string) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [motif, setMotif] = useState("");
  const [erreur, setErreur] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (refus && !d.open) d.showModal();
    if (!refus && d.open) d.close();
  }, [refus]);

  function confirmer() {
    if (!motif.trim()) return setErreur(true);
    onConfirmer(motif.trim());
  }

  return (
    <dialog
      ref={ref}
      onClose={() => {
        setMotif("");
        setErreur(false);
        onFermer();
      }}
      aria-labelledby="refus-titre"
      className="m-auto w-[min(480px,calc(100%-32px))] rounded-lg border border-line bg-surface p-6 shadow-hover backdrop:bg-ink/40"
    >
      <h2 id="refus-titre" className="font-display text-h3 font-bold text-ink">
        Refuser : {refus?.titre}
      </h2>
      <label htmlFor="refus-motif" className="mt-4 block text-small font-semibold text-ink">
        Motif du refus <span className="font-normal text-ink-muted">(montré à l&apos;entreprise)</span>
      </label>
      <textarea
        id="refus-motif"
        value={motif}
        onChange={(e) => {
          setMotif(e.target.value);
          setErreur(false);
        }}
        rows={4}
        aria-invalid={erreur}
        aria-describedby={erreur ? "refus-motif-erreur" : undefined}
        placeholder="Ex. : précise la durée et la rémunération du stage."
        className={`mt-1 block w-full rounded-md border bg-surface px-3 py-2 text-body text-ink placeholder:text-ink-placeholder ${
          erreur ? "border-danger" : "border-line-strong"
        }`}
      />
      {erreur && (
        <p id="refus-motif-erreur" className="mt-1 flex items-center gap-1 text-caption font-medium text-danger">
          <CircleAlert size={14} aria-hidden />
          Erreur : le motif est obligatoire.
        </p>
      )}
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={() => ref.current?.close()}
          disabled={enCours}
          className="min-h-11 rounded-md px-5 font-semibold text-plum hover:bg-surface-subtle"
        >
          Annuler
        </button>
        <button
          type="button"
          onClick={confirmer}
          disabled={enCours}
          className="min-h-11 rounded-md bg-danger px-5 font-semibold text-surface hover:opacity-90 disabled:cursor-wait disabled:opacity-70"
        >
          {enCours ? "Envoi…" : "Refuser"}
        </button>
      </div>
    </dialog>
  );
}

function Message({ type, texte }: { type: "succes" | "erreur"; texte: string }) {
  return type === "succes" ? (
    <p className="flex items-center gap-2 rounded-md bg-success-soft px-3 py-2 text-small font-medium text-success">
      <CircleCheck size={16} aria-hidden />
      {texte}
    </p>
  ) : (
    <p
      role="alert"
      className="flex items-center gap-2 rounded-md bg-danger-soft px-3 py-2 text-small font-medium text-danger"
    >
      <CircleAlert size={16} aria-hidden />
      Erreur : {texte}
    </p>
  );
}

function Vide({ texte }: { texte: string }) {
  return (
    <p className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-line-strong bg-surface px-4 py-8 text-small text-ink-muted">
      <Inbox size={16} aria-hidden />
      {texte}
    </p>
  );
}
