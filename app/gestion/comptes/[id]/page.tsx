import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import FormulaireCompte from "@/components/auth/FormulaireCompte";
import { exigerAdmin } from "@/lib/auth/session";
import { trouverUtilisateur } from "@/lib/auth/utilisateurs";
import { listerEntreprises } from "@/lib/serveur/entreprises";

export const metadata: Metadata = {
  title: "Modifier un compte · CampusConnect",
};

export default function PageModifierCompte({ params }: PageProps<"/gestion/comptes/[id]">) {
  return (
    <div className="mx-auto max-w-xl">
      <Link
        href="/gestion/comptes"
        className="inline-flex min-h-11 items-center gap-2 text-small font-semibold text-plum hover:underline"
      >
        <ArrowLeft size={16} aria-hidden />
        Retour aux comptes
      </Link>
      <h1 className="mt-2 font-display text-h1 font-bold text-plum">Modifier le compte</h1>
      <div className="mt-8 rounded-lg border border-line bg-surface p-5 sm:p-8">
        <Suspense
          fallback={<p className="text-center text-small text-ink-muted">Chargement…</p>}
        >
          <Formulaire params={params} />
        </Suspense>
      </div>
    </div>
  );
}

async function Formulaire({ params }: Pick<PageProps<"/gestion/comptes/[id]">, "params">) {
  await exigerAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const [compte, entreprises] = await Promise.all([trouverUtilisateur(id), listerEntreprises()]);
  if (!compte) notFound();

  return (
    <>
      <p className="mb-5 text-small text-ink-muted">
        Compte créé le{" "}
        {compte.createdAt.toLocaleDateString("fr-FR", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })}
        .
      </p>
      <FormulaireCompte
        entreprises={entreprises.map((e) => ({ id: e.id, nom: e.nom }))}
        compte={{
          id: compte.id,
          prenom: compte.prenom ?? "",
          nom: compte.nom,
          email: compte.email,
          role: compte.role,
          entrepriseId: compte.entrepriseId ? String(compte.entrepriseId) : "",
        }}
      />
    </>
  );
}
