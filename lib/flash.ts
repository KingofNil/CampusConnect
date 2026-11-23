// Message à afficher une seule fois sur la page suivante
// (ex. « NordTech a été ajoutée. » après le formulaire).
// Gardé en mémoire côté navigateur : il survit à une navigation client, pas à un rechargement.
// Lecture et effacement sont séparés pour résister au double rendu du mode strict de React.

let message: string | null = null;

export function definirFlash(texte: string) {
  message = texte;
}

export function lireFlash(): string | null {
  return message;
}

export function effacerFlash() {
  message = null;
}
