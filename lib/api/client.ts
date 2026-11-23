// Outils communs aux requêtes vers l'API (navigateur).
//
// L'API est celle de ce projet : les routes app/api/* (Next + Prisma + SQLite).
// Toutes exigent une session ; ce qu'elles renvoient dépend du rôle du compte.

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "/api").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public champs?: Record<string, string | undefined>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function requete<T>(url: string, init?: RequestInit): Promise<T> {
  // FormData (envoi de logo) : le navigateur pose lui-même l'en-tête multipart.
  const json = !(init?.body instanceof FormData);
  const res = await fetch(url, {
    cache: "no-store",
    ...init,
    headers: { ...(json ? { "Content-Type": "application/json" } : {}), ...init?.headers },
  });
  if (!res.ok) {
    // L'API renvoie { erreur, champs? } ; sinon message générique.
    const corps = await res.json().catch(() => null);
    throw new ApiError(
      corps?.erreur ?? `La requête a échoué (${res.status} ${res.statusText}).`,
      res.status,
      corps?.champs,
    );
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export function messageErreur(err: unknown): string {
  return err instanceof Error ? err.message : "Une erreur inattendue est survenue.";
}
