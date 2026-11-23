import "server-only";

// Réponse image (logo). nosniff + CSP : le navigateur ne l'interprète que comme une image.
export function reponseImage(octets: Uint8Array, type: string, cache: string): Response {
  return new Response(new Uint8Array(octets), {
    headers: {
      "Content-Type": type,
      "Cache-Control": cache,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'",
    },
  });
}
