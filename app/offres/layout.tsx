import EnTete from "@/components/EnTete";

// Espace étudiant. Les autres comptes peuvent aussi consulter la liste (sans favoris).
export default function OffresLayout({ children }: LayoutProps<"/offres">) {
  return (
    <>
      <EnTete
        accueil="/offres"
        libelleAccueil="offres"
        roles={["etudiant", "entreprise", "ecole", "admin"]}
        liens={[{ href: "/offres", libelle: "Offres" }]}
      />
      <main className="mx-auto w-full max-w-[1280px] flex-1 px-8 pt-12 pb-18">{children}</main>
    </>
  );
}
