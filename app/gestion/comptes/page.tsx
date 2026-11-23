import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Building2, CircleCheck, GraduationCap, Pencil, School, Shield } from "lucide-react";
import BoutonSupprimerCompte from "@/components/auth/BoutonSupprimerCompte";
import FormulaireCompte from "@/components/auth/FormulaireCompte";
import { exigerAdmin } from "@/lib/auth/session";
import { listerUtilisateurs, nomComplet } from "@/lib/auth/utilisateurs";
import { libellesRole, type Role } from "@/lib/roles";
import { listerEntreprises } from "@/lib/serveur/entreprises";

export const metadata: Metadata = {
  title: "Comptes · CampusConnect",
};

const iconeRole: Record<Role, React.ReactNode> = {
  etudiant: <GraduationCap size={20} />,
  entreprise: <Building2 size={20} />,
  ecole: <School size={20} />,
  admin: <Shield size={20} />,
};

// Ordre d'affichage des groupes.
const ordre: Role[] = ["admin", "ecole", "entreprise", "etudiant"];

export default function PageComptes({ searchParams }: PageProps<"/gestion/comptes">) {
  return (
    <>
      <p className="text-overline font-semibold uppercase text-ink-muted">Administration</p>
      <h1 className="mt-2 font-display text-h1 font-bold text-plum">Comptes</h1>
      <p className="mt-2 text-body text-ink-muted">
        Crée, modifie ou supprime les comptes : étudiants, entreprises, école et admins.
      </p>
      <Suspense
        fallback={
          <p className="mt-8 rounded-lg border border-line bg-surface p-10 text-center text-small text-ink-muted">
            Chargement des comptes…
          </p>
        }
      >
        <Comptes searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Comptes({ searchParams }: Pick<PageProps<"/gestion/comptes">, "searchParams">) {
  // Seul l'admin gère les comptes ; les autres sont renvoyés vers leur espace.
  const admin = await exigerAdmin();
  const [comptes, entreprises] = await Promise.all([listerUtilisateurs(), listerEntreprises()]);
  const nomEntreprise = new Map(entreprises.map((e) => [e.id, e.nom]));
  const { modifie } = await searchParams;
  const nomModifie = Array.isArray(modifie) ? modifie[0] : modifie;

  return (
    <>
      {nomModifie && (
        <p
          role="status"
          className="mt-6 flex items-center gap-2 rounded-md bg-success-soft px-3 py-2 text-small font-medium text-success"
        >
          <CircleCheck size={16} aria-hidden />
          Le compte de {nomModifie} a été modifié.
        </p>
      )}
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-8">
          {ordre.map((role) => {
            const groupe = comptes.filter((c) => c.role === role);
            return (
              <section key={role} aria-labelledby={`groupe-${role}`}>
                <h2 id={`groupe-${role}`} className="mb-3 font-display text-h3 font-bold text-ink">
                  {libellesRole[role]}
                  <span className="ml-2 text-body font-medium text-ink-muted">{groupe.length}</span>
                </h2>
                {groupe.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-line-strong bg-surface px-4 py-6 text-center text-small text-ink-muted">
                    Aucun compte {libellesRole[role].toLowerCase()}.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {groupe.map((c) => (
                      <li
                        key={c.id}
                        className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <div
                            aria-hidden
                            className="flex size-11 shrink-0 items-center justify-center rounded-md bg-plum-soft text-plum"
                          >
                            {iconeRole[c.role]}
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-title font-semibold text-ink">
                              {nomComplet(c)}
                              {c.id === admin.id && (
                                <span className="ml-2 text-caption font-medium text-ink-muted">
                                  (toi)
                                </span>
                              )}
                            </h3>
                            <p className="mt-0.5 truncate text-caption font-medium text-ink-muted">
                              {c.email}
                              {c.role === "entreprise" &&
                                ` · ${
                                  c.entrepriseId
                                    ? (nomEntreprise.get(c.entrepriseId) ?? "Entreprise supprimée")
                                    : "Aucune entreprise rattachée"
                                }`}
                              {" · créé le "}
                              {c.createdAt.toLocaleDateString("fr-FR", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </p>
                          </div>
                        </div>
                        <div className="flex shrink-0 flex-wrap items-start gap-2">
                          <Link
                            href={`/gestion/comptes/${c.id}`}
                            aria-label={`Modifier le compte de ${nomComplet(c)}`}
                            className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line-strong px-4 text-small font-semibold text-plum hover:bg-surface-subtle"
                          >
                            <Pencil size={16} aria-hidden />
                            Modifier
                          </Link>
                          {c.id !== admin.id && (
                            <BoutonSupprimerCompte id={c.id} nom={nomComplet(c)} />
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>

        <section
          aria-labelledby="titre-nouveau-compte"
          className="h-fit rounded-lg border border-line bg-surface p-5 lg:sticky lg:top-24"
        >
          <h2 id="titre-nouveau-compte" className="font-display text-h3 font-bold text-ink">
            Nouveau compte
          </h2>
          <div className="mt-4">
            <FormulaireCompte entreprises={entreprises.map((e) => ({ id: e.id, nom: e.nom }))} />
          </div>
        </section>
      </div>
    </>
  );
}
