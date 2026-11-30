import "server-only";
import type { Role } from "@/lib/roles";

// Connexion rapide pour les présentations : un clic connecte au compte de démo du rôle
// (comptes créés par prisma/seed.ts), sans saisir d'identifiants.
// Activée en développement, ou en production si DEMO_CONNEXION=1 (à retirer après la soutenance).

export const comptesDemo: Record<Role, string> = {
  etudiant: "etudiant@campusconnect.fr",
  entreprise: "entreprise@campusconnect.fr",
  ecole: "gestionnaire@campusconnect.fr",
  admin: "admin@campusconnect.fr",
};

export function connexionDemoActive(): boolean {
  return process.env.NODE_ENV !== "production" || process.env.DEMO_CONNEXION === "1";
}
