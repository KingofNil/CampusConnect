import EnTete from "@/components/EnTete";

// Espace école : comptes école et admin (voir proxy.ts et lib/auth).
export default function GestionLayout({ children }: LayoutProps<"/gestion">) {
  return (
    <>
      <EnTete
        accueil="/gestion"
        libelleAccueil="espace école"
        roles={["ecole", "admin"]}
        liens={[
          { href: "/gestion/validations", libelle: "Validations" },
          { href: "/gestion/entreprise", libelle: "Entreprises" },
          { href: "/gestion/offre", libelle: "Offres" },
          { href: "/gestion/comptes", libelle: "Comptes", admin: true },
        ]}
      />
      <main className="mx-auto w-full max-w-[1280px] flex-1 px-8 pt-12 pb-18">{children}</main>
    </>
  );
}
