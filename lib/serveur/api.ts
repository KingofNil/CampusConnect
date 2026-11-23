import "server-only";
import { NextResponse } from "next/server";
import { utilisateurConnecte } from "@/lib/auth/session";
import type { Utilisateur } from "@/lib/auth/utilisateurs";
import type { Role } from "@/lib/roles";

// Erreur renvoyée proprement au client : { erreur, champs? } avec le bon code HTTP.
export class ErreurApi extends Error {
  constructor(
    public status: number,
    message: string,
    public champs?: Record<string, string | undefined>,
  ) {
    super(message);
  }
}

// Enveloppe chaque handler : transforme les erreurs en réponses JSON.
export async function repondre(traitement: () => Promise<unknown>): Promise<NextResponse> {
  try {
    const resultat = await traitement();
    return resultat === undefined
      ? new NextResponse(null, { status: 204 })
      : NextResponse.json(resultat);
  } catch (err) {
    if (err instanceof ErreurApi)
      return NextResponse.json(
        { erreur: err.message, champs: err.champs },
        { status: err.status },
      );
    console.error("[api]", err);
    return NextResponse.json({ erreur: "Erreur interne du serveur." }, { status: 500 });
  }
}

// Toutes les routes exigent une session valide (le site est réservé aux comptes).
export async function exigerSessionApi(): Promise<Utilisateur> {
  const utilisateur = await utilisateurConnecte();
  if (!utilisateur) throw new ErreurApi(401, "Connecte-toi pour effectuer cette action.");
  return utilisateur;
}

export async function exigerRoleApi(...autorises: Role[]): Promise<Utilisateur> {
  const utilisateur = await exigerSessionApi();
  if (!autorises.includes(utilisateur.role))
    throw new ErreurApi(403, "Ton compte n'a pas accès à cette action.");
  return utilisateur;
}

// Comptes école et admin.
export function exigerPersonnelApi(): Promise<Utilisateur> {
  return exigerRoleApi("ecole", "admin");
}

// Compte entreprise rattaché à une fiche : renvoie aussi l'id de cette fiche.
export async function exigerEntrepriseApi(): Promise<Utilisateur & { entrepriseId: number }> {
  const utilisateur = await exigerRoleApi("entreprise");
  if (!utilisateur.entrepriseId)
    throw new ErreurApi(403, "Ce compte n'est rattaché à aucune entreprise. Contacte l'école.");
  return { ...utilisateur, entrepriseId: utilisateur.entrepriseId };
}

export function lireId(brut: string): number {
  const id = Number(brut);
  if (!Number.isInteger(id) || id <= 0) throw new ErreurApi(400, "Identifiant invalide.");
  return id;
}

export async function lireJson(request: Request): Promise<Record<string, unknown>> {
  try {
    const corps = await request.json();
    if (corps && typeof corps === "object" && !Array.isArray(corps))
      return corps as Record<string, unknown>;
  } catch {}
  throw new ErreurApi(400, "Corps de requête JSON invalide.");
}

// Chaîne facultative : "" ou absent → null.
export function texteOuNull(v: unknown): string | null {
  return typeof v === "string" && v.trim() ? v.trim() : null;
}
