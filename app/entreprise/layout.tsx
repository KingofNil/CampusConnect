import EnTete from "@/components/EnTete";

// Espace entreprise : comptes entreprise rattachés à une fiche.
export default function EntrepriseLayout({ children }: LayoutProps<"/entreprise">) {
  return (
    <>
      <EnTete
        accueil="/entreprise"
        libelleAccueil="espace entreprise"
        roles={["entreprise"]}
        liens={[
          { href: "/entreprise", libelle: "Mon entreprise" },
          { href: "/entreprise/offre/new", libelle: "Proposer une offre" },
        ]}
      />
      <main className="mx-auto w-full max-w-[1280px] flex-1 px-8 pt-12 pb-18">{children}</main>
    </>
  );
}
