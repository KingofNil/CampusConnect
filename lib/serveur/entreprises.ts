import "server-only";
import { prisma } from "@/lib/db";
import {
  LOGO_TAILLE_MAX,
  LOGO_TYPES,
  type Entreprise,
  type EntrepriseInput,
} from "@/lib/entreprises";
import { ErreurApi, texteOuNull } from "@/lib/serveur/api";
import { validerEntreprise } from "@/lib/validation";

// Colonnes renvoyées au navigateur : jamais les octets du logo (servis à part).
const COLONNES = {
  id: true,
  nom: true,
  secteur: true,
  ville: true,
  siteWeb: true,
  email: true,
  tel: true,
  logoMaj: true,
} as const;

type Ligne = Omit<Entreprise, "logoUrl"> & { logoMaj: Date | null };

// ?v=… change à chaque nouveau logo : le navigateur ne garde pas l'ancien en cache.
export function versEntreprise({ logoMaj, ...e }: Ligne): Entreprise {
  return {
    ...e,
    logoUrl: logoMaj ? `/api/entreprises/${e.id}/logo?v=${logoMaj.getTime()}` : null,
  };
}

// Lit et valide le corps d'une requête de création / modification.
export function lireEntreprise(corps: Record<string, unknown>): EntrepriseInput {
  const data: EntrepriseInput = {
    nom: typeof corps.nom === "string" ? corps.nom.trim() : "",
    secteur: texteOuNull(corps.secteur),
    ville: texteOuNull(corps.ville),
    siteWeb: texteOuNull(corps.siteWeb),
    email: texteOuNull(corps.email),
    tel: texteOuNull(corps.tel),
  };
  const erreurs = validerEntreprise(data);
  if (Object.keys(erreurs).length)
    throw new ErreurApi(400, "Certains champs sont invalides.", erreurs);
  return data;
}

// Fichier « logo » d'un formulaire multipart : vérifie le type et la taille.
export async function lireFichierLogo(
  formData: FormData,
): Promise<{ octets: Uint8Array<ArrayBuffer>; type: string } | null> {
  const fichier = formData.get("logo");
  if (!(fichier instanceof File) || fichier.size === 0) return null;
  if (!LOGO_TYPES.includes(fichier.type))
    throw new ErreurApi(400, "Le logo doit être une image PNG, JPEG ou WebP.", {
      logo: "Format accepté : PNG, JPEG ou WebP.",
    });
  if (fichier.size > LOGO_TAILLE_MAX)
    throw new ErreurApi(400, "Le logo dépasse 500 Ko.", { logo: "500 Ko maximum." });
  return { octets: new Uint8Array(await fichier.arrayBuffer()), type: fichier.type };
}

export async function listerEntreprises(): Promise<Entreprise[]> {
  const lignes = await prisma.entreprise.findMany({ select: COLONNES, orderBy: { nom: "asc" } });
  return lignes.map(versEntreprise);
}

export async function recupererEntreprise(id: number): Promise<Entreprise> {
  const ligne = await prisma.entreprise.findUnique({ where: { id }, select: COLONNES });
  if (!ligne) throw new ErreurApi(404, "Cette entreprise n'existe pas.");
  return versEntreprise(ligne);
}

export async function creerEntreprise(data: EntrepriseInput): Promise<Entreprise> {
  return versEntreprise(await prisma.entreprise.create({ data, select: COLONNES }));
}

export async function modifierEntreprise(id: number, data: EntrepriseInput): Promise<Entreprise> {
  await recupererEntreprise(id); // 404 si absente
  return versEntreprise(await prisma.entreprise.update({ where: { id }, data, select: COLONNES }));
}

// ---------- Logo ----------

export async function lireLogo(id: number): Promise<{ octets: Uint8Array; type: string }> {
  const e = await prisma.entreprise.findUnique({
    where: { id },
    select: { logo: true, logoType: true },
  });
  if (!e?.logo || !e.logoType) throw new ErreurApi(404, "Pas de logo pour cette entreprise.");
  return { octets: e.logo, type: e.logoType };
}

export async function definirLogo(
  id: number,
  logo: { octets: Uint8Array<ArrayBuffer>; type: string } | null,
): Promise<Entreprise> {
  await recupererEntreprise(id);
  return versEntreprise(
    await prisma.entreprise.update({
      where: { id },
      data: logo
        ? { logo: logo.octets, logoType: logo.type, logoMaj: new Date() }
        : { logo: null, logoType: null, logoMaj: null },
      select: COLONNES,
    }),
  );
}

// ---------- Suppression ----------

// Supprime l'entreprise ET ses offres, dans une transaction :
// 1. supprime les offres rattachées (leurs favoris partent avec, en cascade) ;
// 2. vérifie qu'il n'en reste aucune ;
// 3. seulement alors, supprime l'entreprise.
// Si une étape échoue, rien n'est supprimé (rollback). Les comptes entreprise
// rattachés sont conservés mais détachés (id_entreprise → NULL).
export async function supprimerEntrepriseEtOffres(
  id: number,
): Promise<{ offresSupprimees: number }> {
  return prisma.$transaction(async (tx) => {
    const entreprise = await tx.entreprise.findUnique({ where: { id }, select: { id: true } });
    if (!entreprise) throw new ErreurApi(404, "Cette entreprise n'existe pas.");

    const { count } = await tx.offre.deleteMany({ where: { entrepriseId: id } });

    const restantes = await tx.offre.count({ where: { entrepriseId: id } });
    if (restantes > 0)
      throw new ErreurApi(
        409,
        `${restantes} offre(s) n'ont pas pu être supprimée(s) : l'entreprise est conservée.`,
      );

    await tx.entreprise.delete({ where: { id } });
    return { offresSupprimees: count };
  });
}
