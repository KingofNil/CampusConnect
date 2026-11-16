# CampusConnect — Charte graphique

> Version en ligne : https://claude.ai/artifact/Q4naz5PdD1Xxdi7s3ZQTTz
> Version PDF : [`charte-graphique.pdf`](charte-graphique.pdf) · Tokens : [`tokens.json`](tokens.json)

CampusConnect met en relation les étudiants de l'école et les entreprises partenaires pour les stages et les alternances. Ce produit doit faire gagner du temps : on arrive, on cherche, on trouve, on enregistre. La charte sert ce but. L'interface est claire, calme et nette, avec une seule couleur forte à la fois.

Cette charte couvre le logo, les couleurs, la typographie, les espacements, les rayons, les ombres, les icônes, le ton et les composants de base. Toutes les valeurs viennent du logo et de la maquette « Accueil étudiant ».

## Principes

1. **Un écran, une action principale.** Sur la page d'accueil, c'est chercher une offre. Il n'y a qu'un seul bouton prune plein par zone.
2. **Peu de texte.** Pas de phrase d'accroche si un titre suffit. Les cartes d'offre n'affichent pas de description, seulement le titre, l'entreprise, le contrat, la ville, la durée et la date de début.
3. **Des fonds clairs.** Le fond de page est `bg`, les cartes sont `surface`. Il n'y a pas de grande zone sombre.
4. **Le prune structure, le corail ponctue.** Le prune (`plum`) porte les actions et les titres. Le corail (`coral`) sert aux détails : marque-page, surlignage, pastille.
5. **Des volumes doux.** Coins arrondis généreux, bordures fines, ombres légères qui n'apparaissent qu'au survol.

## Logo

Le logo est composé du **symbole** (deux C entrelacés, prune et corail, coiffés d'un mortier) et du **nom** sur deux lignes, séparés par un trait corail vertical.

- **Logo complet :** `public/logo/logo_campus_connect.png`. C'est la version à utiliser par défaut, dans l'en-tête, le pied de page et les documents.
- **Symbole seul :** sert quand la place manque (favicon, icône d'application, avatar de compte, en-tête sur mobile). *Pas encore dans le dépôt.*

**Zone de protection.** Autour du logo, laisser un espace libre au moins égal à la hauteur du mortier.

**Tailles minimales.** Le logo complet ne descend pas sous 120 px de large (42 px de haut dans l'en-tête). Le symbole seul ne descend pas sous 24 px.

**Fonds autorisés.** Blanc (`surface`) ou fond de page (`bg`). Il n'existe pas encore de version blanche du logo. Sur un fond sombre ou sur une photo, il faut poser le logo sur une plaque blanche à coins `radius-md`.

**À ne pas faire.** Changer les couleurs, déformer, ajouter une ombre ou un contour, réécrire le nom dans une autre police, séparer le mortier des C.

## Couleurs

| Rôle | Token | Valeur | Usage |
|---|---|---|---|
| Principale | `plum` | #561243 | Bouton principal, titres de page, liens, cases cochées, focus |
| Principale foncée | `plum-strong` | #3D0B30 | Survol du bouton principal, texte sur corail |
| Principale douce | `plum-soft` | #F5EAF1 | Badge Alternance, onglet actif, avatar |
| Accent | `coral` | #FF6157 | Marque-page actif, pastilles, icônes décoratives |
| Accent texte | `coral-text` | #A8302A | Texte du badge Stage |
| Accent doux | `coral-soft` | #FFE7E4 | Badge Stage, surlignage d'un mot dans un titre |
| Texte | `ink`, `ink-body`, `ink-muted` | #111111, #2B2925, #5F5B53 | Titres d'offres, texte courant, texte secondaire |
| Fonds | `bg`, `surface`, `surface-subtle` | #F8F5F3, #FFFFFF, #F3EDEA | Page, cartes, étiquettes |
| Bordures | `line`, `line-strong` | #EEE7E3, #DDD3CE | Cartes, champs, séparateurs |
| États | `success`, `warning`, `danger` (+ `-soft`) | | Messages et validations de formulaire |

**Proportions à viser :** environ 80 % de fonds clairs (`bg`, `surface`), 15 % de prune, 5 % de corail.

**Règles de contraste (WCAG AA) :**
- Le texte blanc sur `plum` est lisible (13,4:1).
- Le `coral` ne doit **jamais** servir pour du texte : il n'atteint que 2,96:1 sur blanc. Pour un texte corail, on prend `coral-text`.
- Sur un fond `coral`, le texte est en `plum-strong`, jamais en blanc.
- Une erreur s'affiche en `danger` (#B42318), qui reste distinct du corail de la marque.

## Typographie

Deux polices, gratuites sur Google Fonts :

- **Outfit** (`--font-display`), en gras 700, pour les titres. Ronde et géométrique, elle fait écho aux lettres du logo.
- **DM Sans** (`--font-sans`), en 400, 500 et 600, pour tout le reste.

| Style | Police | Taille / interligne | Graisse | Usage |
|---|---|---|---|---|
| `display` | Outfit | 56 / 60 | 700 | Accroche de page publique |
| `h1` | Outfit | 40 / 44 | 700 | Titre de page, en prune |
| `h2` | Outfit | 28 / 34 | 700 | Titre de section |
| `h3` | Outfit | 22 / 28 | 700 | Titre de liste, compteur de résultats |
| `title` | DM Sans | 18 / 24 | 600 | Titre d'une offre |
| `body` | DM Sans | 15 / 22 | 400 | Texte courant |
| `small` | DM Sans | 14 / 20 | 400 | Texte secondaire |
| `caption` | DM Sans | 13 / 18 | 500 | Entreprise, date, étiquettes |
| `overline` | DM Sans | 12 / 16 | 600, majuscules | Titre d'un groupe de filtres |

Les titres Outfit ont un interlettrage resserré (−0,02 à −0,03 em). On écrit en minuscules avec une majuscule initiale, jamais tout en capitales, sauf pour `overline`.

## Espacements, rayons, ombres

**Grille de 4 px.** Les écarts utilisés sont 4, 8, 12, 16, 20, 24, 32, 40 et 72 px (`space-1` à `space-18`). Une carte a un padding de `space-5` (20 px). Deux cartes sont séparées par `space-3` (12 px) et deux colonnes par `space-6` (24 px). Le contenu fait au maximum 1280 px de large, avec des marges de `space-8`.

**Rayons.** 8 px pour les étiquettes (`radius-sm`), 12 px pour les boutons et les champs (`radius-md`), 18 px pour les cartes et la barre de recherche (`radius-lg`), et un cercle complet pour les avatars et les pastilles (`radius-full`).

**Ombres.** Les cartes n'ont pas d'ombre au repos : une bordure `line` suffit. Au survol, elles prennent `shadow-hover` et montent de 1 px. Seule la barre de recherche garde une ombre en permanence (`shadow-search`).

## Mise en page

L'espace étudiant s'organise en 3 colonnes sur ordinateur :

- **à gauche (250 px) :** le profil et « Ma sélection » ;
- **au centre :** les résultats ;
- **à droite (250 px) :** les filtres.

En dessous de 1024 px, les colonnes passent les unes sous les autres, dans l'ordre profil, résultats puis filtres. La barre de recherche reste toujours en haut, sur toute la largeur.

## Icônes

Les icônes sont au trait, à la façon de [Lucide](https://lucide.dev) : épaisseur 2, extrémités arrondies, taille 20 px dans les champs et 14 px dans les étiquettes. Elles prennent la couleur du texte qui les accompagne (`currentColor`). Pas d'emoji, ni d'icônes pleines, sauf le marque-page actif, rempli en `coral`.

Les icônes utilisées sont : recherche (loupe), lieu (repère), durée (horloge), début (calendrier), contrat (mallette), enregistrer (marque-page), menu (chevron).

## Ton et rédaction

- **On tutoie** l'étudiant : « Trouve ton stage », « Modifie ta recherche ».
- **Des phrases courtes, avec le verbe en premier sur les boutons :** « Rechercher », « Voir mon profil », « Tout réinitialiser ». Jamais « OK » ni « Valider » seuls.
- **Des chiffres plutôt que des adjectifs :** « 6 offres », « il y a 2 j », « 12 mois ».
- **Une écriture inclusive avec point médian** dans les titres de poste : « Développeur·se ».
- **Un message vide dit quoi faire :** « Aucune offre trouvée. Modifie ta recherche ou tes filtres. »
- **Pas d'emoji, pas de points d'exclamation, pas de jargon RH.**

## Accessibilité

- Le texte respecte un contraste d'au moins 4,5:1 (3:1 à partir de 24 px en gras).
- Le focus clavier est toujours visible : un contour `focus` de 2 px, décalé de 2 px.
- Les zones cliquables font au moins 44 × 44 px. Un bouton icône (marque-page) porte un `aria-label`.
- Le type de contrat ne se distingue pas que par la couleur : chaque badge a aussi son libellé et son icône.

## Mise en œuvre dans le projet

Les tokens sont déclarés dans [`app/globals.css`](../../app/globals.css) (bloc `@theme` de Tailwind v4) et s'utilisent directement en classes : `bg-plum`, `text-coral-text`, `font-display`, `text-h1`, `rounded-lg`, `shadow-hover`…

Les polices sont chargées dans [`app/layout.tsx`](../../app/layout.tsx) avec `next/font/google` (`Outfit` et `DM_Sans`), qui exposent `--font-outfit` et `--font-dm-sans`. Les icônes viennent de `lucide-react`.
