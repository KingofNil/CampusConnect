import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ConnexionDemo from "@/components/auth/ConnexionDemo";
import FormulaireConnexion from "@/components/auth/FormulaireConnexion";
import { connexionDemoActive } from "@/lib/auth/demo";
import logo from "@/public/logo/logo_campus_connect.png";

// Écran de connexion commun. Après connexion, chaque compte arrive dans l'espace
// de son rôle (étudiant, entreprise, école) : la page choisie ne change que le texte.
export default function EcranConnexion({
  titre,
  texte,
  autre,
}: {
  titre: string;
  texte: string;
  autre: { href: string; libelle: string };
}) {
  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden px-8 py-16">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -left-32 size-[28rem] rounded-full bg-coral-soft blur-3xl" />
        <div className="absolute -right-32 -bottom-40 size-[32rem] rounded-full bg-plum-soft blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 text-small font-semibold text-plum hover:underline"
        >
          <ArrowLeft size={16} aria-hidden />
          Retour à l&apos;accueil
        </Link>
        <div className="mt-2 rounded-lg border border-line bg-surface p-8">
          <Image src={logo} alt="CampusConnect" priority className="h-[42px] w-auto" />
          <h1 className="mt-6 font-display text-h2 font-bold text-plum">{titre}</h1>
          <p className="mt-1 text-small text-ink-muted">{texte}</p>
          <div className="mt-6">
            <FormulaireConnexion />
          </div>
          {connexionDemoActive() && <ConnexionDemo />}
          <p className="mt-6 border-t border-line pt-4 text-small text-ink-muted">
            Pas de compte ? Il est créé par l&apos;administrateur de l&apos;école.{" "}
            <Link href={autre.href} className="font-semibold text-plum hover:underline">
              {autre.libelle}
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
