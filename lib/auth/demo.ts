import "server-only";
import type { Role } from "@/lib/roles";

// Connexion rapide pour les présentations : un clic connecte au compte de démo du rôle
// (comptes créés par prisma/seed.ts), sans saisir d'identifiants.

export const comptesDemo: Record<Role, string> = {
  etudiant: "etudiant@campusconnect.fr",
  entreprise: "entreprise@campusconnect.fr",
  ecole: "gestionnaire@campusconnect.fr",
  admin: "admin@campusconnect.fr",
};
