import type { Entreprise } from "@/lib/entreprises";

// Logo de l'entreprise, ou son initiale sur fond prune s'il n'y en a pas.
export default function LogoEntreprise({
  entreprise,
  taille = "md",
}: {
  entreprise?: Pick<Entreprise, "nom" | "logoUrl"> | null;
  taille?: "sm" | "md" | "lg";
}) {
  const dim = taille === "sm" ? "size-9" : taille === "lg" ? "size-20" : "size-11";
  if (entreprise?.logoUrl)
    return (
      // eslint-disable-next-line @next/next/no-img-element -- image servie par l'API, taille fixe
      <img
        src={entreprise.logoUrl}
        alt=""
        className={`${dim} shrink-0 rounded-md border border-line bg-surface object-contain p-0.5`}
      />
    );
  return (
    <div
      aria-hidden
      className={`${dim} flex shrink-0 items-center justify-center rounded-md bg-plum-soft font-display text-plum ${
        taille === "lg" ? "text-h2" : "text-title"
      }`}
    >
      {(entreprise?.nom ?? "?").charAt(0)}
    </div>
  );
}
