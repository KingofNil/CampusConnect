// Rôles des comptes (colonne utilisateurs.role_utilisateurs). Utilisable partout.
//   etudiant   : consulte les offres validées, gère ses favoris ;
//   entreprise : propose des offres et des modifications de sa fiche (validées par l'école) ;
//   ecole      : gère entreprises et offres, valide les propositions des entreprises ;
//   admin      : tout ce que fait l'école + gestion des comptes.

export type Role = "etudiant" | "entreprise" | "ecole" | "admin";

export const roles: Role[] = ["etudiant", "entreprise", "ecole", "admin"];

export const libellesRole: Record<Role, string> = {
  etudiant: "Étudiant",
  entreprise: "Entreprise",
  ecole: "École",
  admin: "Admin",
};

export function estRole(v: unknown): v is Role {
  return roles.includes(v as Role);
}

// Personnel de l'école : accès à /gestion et aux validations.
export function estPersonnelEcole(role: Role): boolean {
  return role === "ecole" || role === "admin";
}

// Page d'arrivée après connexion.
export function espaceDuRole(role: Role): "/offres" | "/entreprise" | "/gestion" {
  if (role === "etudiant") return "/offres";
  if (role === "entreprise") return "/entreprise";
  return "/gestion";
}
