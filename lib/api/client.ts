// Outils communs aux requêtes API.
//
// Tant que NEXT_PUBLIC_API_URL n'est pas défini, les modules lib/api/* travaillent
// sur des données en dur gardées en mémoire côté navigateur : les changements
// tiennent jusqu'au rechargement de la page.
// Pour brancher la vraie API, définir dans .env.local :
//   NEXT_PUBLIC_API_URL=https://api.exemple.fr

export const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function requete<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) {
    throw new ApiError(
      `La requête a échoué (${res.status} ${res.statusText}).`,
      res.status,
    );
  }
  // 204 No Content : rien à lire
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// Simule un petit délai réseau pour voir les états de chargement (données en dur).
export const attendre = () => new Promise((r) => setTimeout(r, 200));

export function messageErreur(err: unknown): string {
  return err instanceof Error ? err.message : "Une erreur inattendue est survenue.";
}
