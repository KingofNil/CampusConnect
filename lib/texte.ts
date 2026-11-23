// Ignore les accents et la casse : « etoile » trouve « L'Étoile du Nord »
export function normaliser(texte: string) {
  return texte
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}
