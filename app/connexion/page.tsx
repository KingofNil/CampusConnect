import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import FormulaireConnexion from "@/components/auth/FormulaireConnexion";
import logo from "@/public/logo/logo_campus_connect.png";

export const metadata: Metadata = {
  title: "Connexion · CampusConnect",
};

// Connexion à l'espace école (gestionnaires et admins).
export default function PageConnexion() {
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
          <h1 className="mt-6 font-display text-h2 font-bold text-plum">Espace école</h1>
          <p className="mt-1 text-small text-ink-muted">
            Connecte-toi avec ton mail pour gérer les entreprises et les offres.
          </p>
          <div className="mt-6">
            <FormulaireConnexion />
          </div>
        </div>
      </div>
    </main>
  );
}
