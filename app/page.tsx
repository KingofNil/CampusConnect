import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CircleAlert,
  CircleCheck,
  ShieldCheck,
  TriangleAlert,
  UserRound,
} from "lucide-react";
import logo from "@/public/logo/logo_campus_connect.png";
import DemoFormulaire from "@/components/DemoFormulaire";
import DemoOffres from "@/components/DemoOffres";
import { BadgeContrat } from "@/components/OffreCard";

const utilisateurs = [
  {
    icone: Building2,
    role: "Gestionnaire relations entreprises",
    texte: "Crée et met à jour les entreprises partenaires et leurs offres.",
  },
  {
    icone: UserRound,
    role: "Étudiant·e",
    texte: "Consulte les offres, filtre par contrat et enregistre celles qui l'intéressent.",
  },
  {
    icone: ShieldCheck,
    role: "Administrateur·rice",
    texte: "Supprime les données erronées.",
  },
];

const etapes = [
  { titre: "Cadrage", texte: "Besoin, MVP, charte graphique, dépôt Git", fait: true },
  { titre: "Données et API", texte: "Prisma, SQLite, routes CRUD", fait: false },
  { titre: "Interface connectée", texte: "Pages branchées sur l'API", fait: false },
  { titre: "Tests et soutenance", texte: "Recette, README, démonstration", fait: false },
];

export default function Accueil() {
  return (
    <>
      <header className="sticky top-0 z-10 border-b border-line bg-surface">
        <nav className="mx-auto flex max-w-[1280px] items-center justify-between gap-6 px-8 py-3">
          <Link href="/" aria-label="CampusConnect, accueil">
            <Image src={logo} alt="CampusConnect" priority className="h-[42px] w-auto" />
          </Link>
          <ul className="flex items-center gap-2 text-body font-semibold text-ink-body">
            <li>
              <a href="#projet" className="rounded-md px-3 py-2 hover:bg-surface-subtle">
                Le projet
              </a>
            </li>
            <li>
              <a href="#demo" className="rounded-md px-3 py-2 hover:bg-surface-subtle">
                Démo
              </a>
            </li>
            <li>
              <Link href="/offres" className="rounded-md px-3 py-2 hover:bg-surface-subtle">
                Offres
              </Link>
            </li>
            <li className="ml-2 hidden rounded-full bg-plum-soft px-3 py-1 text-caption font-medium text-plum sm:block">
              Version démo
            </li>
          </ul>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-8">
        {/* 1. Présentation du projet */}
        <section id="projet" className="scroll-mt-20 pt-18">
          <p className="text-overline font-semibold uppercase text-ink-muted">
            Projet transversal · EPSI Lille · B1
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-h1 font-bold text-plum sm:text-display">
            Les entreprises partenaires et leurs offres de stage,{" "}
            <span className="box-decoration-clone rounded-sm bg-coral-soft px-1 sm:whitespace-nowrap">
              au même endroit
            </span>
          </h1>
          <p className="mt-6 max-w-2xl text-title font-normal text-ink-body">
            Aujourd&apos;hui, le service relations entreprises suit ses partenaires
            dans des fichiers dispersés. CampusConnect les centralise : les
            entreprises, leurs offres et leur statut.
          </p>
          <a
            href="#demo"
            className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-md bg-plum px-5 font-semibold text-surface hover:bg-plum-strong"
          >
            Essayer la démo
            <ArrowRight size={18} aria-hidden />
          </a>

          <h2 className="mt-18 font-display text-h2 font-bold text-ink">Pour qui</h2>
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {utilisateurs.map(({ icone: Icone, role, texte }) => (
              <article key={role} className="rounded-lg border border-line bg-surface p-5">
                <div className="flex size-11 items-center justify-center rounded-md bg-plum-soft text-plum">
                  <Icone size={20} aria-hidden />
                </div>
                <h3 className="mt-4 text-title font-semibold text-ink">{role}</h3>
                <p className="mt-1 text-small text-ink-muted">{texte}</p>
              </article>
            ))}
          </div>

          <h2 className="mt-18 font-display text-h2 font-bold text-ink">Avancement</h2>
          <ol className="mt-6 grid gap-3 md:grid-cols-4">
            {etapes.map((e, i) => (
              <li
                key={e.titre}
                className={`rounded-lg border p-5 ${e.fait ? "border-plum bg-surface" : "border-line bg-surface"}`}
              >
                <p className="text-overline font-semibold uppercase text-ink-muted">
                  Séance {i + 1}
                </p>
                <h3 className="mt-2 text-title font-semibold text-ink">{e.titre}</h3>
                <p className="mt-1 text-small text-ink-muted">{e.texte}</p>
                <p
                  className={`mt-3 inline-flex items-center gap-1 rounded-full px-3 py-1 text-caption font-medium ${
                    e.fait ? "bg-success-soft text-success" : "bg-surface-subtle text-ink-muted"
                  }`}
                >
                  {e.fait && <CircleCheck size={14} aria-hidden />}
                  {e.fait ? "Terminé" : "À venir"}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* 2. Démo interactive */}
        <section id="demo" className="scroll-mt-20 pt-18">
          <h2 className="font-display text-h2 font-bold text-ink">Essaie l&apos;interface</h2>
          <p className="mt-2 text-body text-ink-muted">
            Données fictives : rien n&apos;est enregistré. Recherche
            « développeur », filtre par contrat ou enregistre une offre.
          </p>
          <div className="mt-6">
            <DemoOffres />
          </div>
        </section>

        {/* 3. Composants et messages */}
        <section className="pt-18 pb-18">
          <h2 className="font-display text-h2 font-bold text-ink">Formulaires et messages</h2>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <DemoFormulaire />

            <div className="space-y-4 rounded-lg border border-line bg-surface p-5">
              <h3 className="font-display text-h3 font-bold text-ink">Badges et états</h3>
              <div className="flex flex-wrap gap-2">
                <BadgeContrat contrat="Stage" />
                <BadgeContrat contrat="Alternance" />
                <span className="rounded-full bg-surface-subtle px-3 py-1 text-caption font-medium text-ink-muted">
                  Clôturée
                </span>
              </div>
              <p className="flex items-center gap-2 rounded-md bg-success-soft px-3 py-2 text-small font-medium text-success">
                <CircleCheck size={16} aria-hidden />
                Offre créée.
              </p>
              <p className="flex items-center gap-2 rounded-md bg-warning-soft px-3 py-2 text-small font-medium text-warning">
                <TriangleAlert size={16} aria-hidden />
                Cette offre se clôture dans 3 j.
              </p>
              <p className="flex items-center gap-2 rounded-md bg-danger-soft px-3 py-2 text-small font-medium text-danger">
                <CircleAlert size={16} aria-hidden />
                Erreur : le titre est obligatoire.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-8 py-6 text-caption font-medium text-ink-muted">
          <span>CampusConnect · Projet EPSI Lille B1 · 2026-2027</span>
          <span>Démo : données fictives</span>
        </div>
      </footer>
    </>
  );
}
