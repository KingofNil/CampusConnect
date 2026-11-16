import Link from "next/link";

const fonctionnalites = [
  {
    titre: "Entreprises partenaires",
    texte:
      "Toutes les entreprises au même endroit : secteur, ville, site web. Fini les fichiers dispersés.",
  },
  {
    titre: "Offres de stage",
    texte:
      "Chaque offre est rattachée à son entreprise, avec un statut clair : ouverte ou clôturée.",
  },
  {
    titre: "Recherche rapide",
    texte:
      "Retrouvez en quelques secondes une offre et l'entreprise qui la publie.",
  },
];

export default function Accueil() {
  return (
    <>
      <header className="bg-accent text-creme">
        <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" className="font-serif text-2xl font-semibold">
            CampusConnect
          </Link>
          <ul className="flex gap-6 text-sm">
            <li>
              <Link href="/" className="hover:underline">
                Accueil
              </Link>
            </li>
            <li>
              <Link href="/entreprises" className="hover:underline">
                Entreprises
              </Link>
            </li>
            <li>
              <Link href="/offres" className="hover:underline">
                Offres
              </Link>
            </li>
          </ul>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-6">
        <section className="py-20 text-center">
          <h1 className="font-serif text-4xl font-semibold sm:text-5xl">
            Les partenaires de l&apos;école, réunis au même endroit
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg">
            CampusConnect aide le service relations entreprises à suivre les
            entreprises partenaires et leurs offres de stage.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              href="/offres"
              className="rounded-md bg-accent px-6 py-3 font-medium text-creme hover:bg-accent-hover"
            >
              Voir les offres
            </Link>
            <Link
              href="/entreprises"
              className="rounded-md border border-accent px-6 py-3 font-medium text-accent hover:bg-creme-fonce"
            >
              Gérer les entreprises
            </Link>
          </div>
        </section>

        <section className="grid gap-6 pb-20 sm:grid-cols-3">
          {fonctionnalites.map((f) => (
            <article
              key={f.titre}
              className="rounded-lg border-t-4 border-accent bg-creme-fonce p-6"
            >
              <h2 className="font-serif text-xl font-semibold">{f.titre}</h2>
              <p className="mt-3 text-sm leading-relaxed">{f.texte}</p>
            </article>
          ))}
        </section>
      </main>

      <footer className="border-t border-creme-fonce py-6 text-center text-sm">
        CampusConnect — Projet EPSI Lille B1
      </footer>
    </>
  );
}
