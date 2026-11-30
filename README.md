# CampusConnect

Mini-CRM pour le service relations entreprises : centraliser les entreprises partenaires et leurs offres de stage.

Projet transversal EPSI Lille — B1 « Conception et développement d'une solution web ».

**Site :** https://campusconnect.halfnil.fr

## Stack

- [Next.js](https://nextjs.org/) 16 — frontend + routes API
- [Prisma](https://www.prisma.io/) 7 — ORM (adaptateur `better-sqlite3`)
- [SQLite](https://www.sqlite.org/) — base de données (fichier `prisma/campusconnect.db`)
- [Tailwind CSS](https://tailwindcss.com/) v4 — styles

## Lancer le projet en local

Prérequis : Node.js 22 ou plus récent, et npm.

```bash
npm install                 # installe et génère le client Prisma
npx prisma migrate deploy   # crée la base prisma/campusconnect.db
npm run db:seed             # comptes, entreprises et offres de démo
npm run dev
```

Puis ouvrir http://localhost:3000.

## Base de données

Schéma : [`prisma/schema.prisma`](prisma/schema.prisma), d'après le MCD du projet. Les tables et colonnes gardent les noms du MCD (`entreprise.id_entreprise`, `mail_entreprise`, `numero`, `offre.date_limite_offre`, `utilisateurs.nom_utilisateurs`…) ; le code les manipule en camelCase via `@map`.

| Table | Colonnes |
|---|---|
| `entreprise` | `id_entreprise`, `nom` (obligatoire), `secteur`, `ville`, `site_web`, `mail_entreprise`, `numero`, `logo` (image en base), `logo_type`, `logo_maj` |
| `offre` | `id_offre`, `titre`, `type`, `statut` (obligatoires), `description`, `date_limite_offre` (NULL = sans limite), `statut_validation` (en_attente / validee / refusee), `motif_refus`, `created_at`, `id_entreprise` → entreprise, `id_auteur` → utilisateurs |
| `utilisateurs` | `id_utilisateurs`, `prenom`, `nom_utilisateurs`, `email` (unique, identifiant), `role_utilisateurs` (etudiant / entreprise / ecole / admin), `mdp` (hash bcrypt), `created_at`, `id_entreprise` → entreprise (comptes entreprise) |
| `favori` | `id_utilisateurs` → utilisateurs, `id_offre` → offre (clé composée), `created_at` — offres mises en favori par un étudiant |
| `modification_offre` | `id_modification_offre`, `id_offre`, `id_auteur`, la version proposée (`titre`, `type`, `statut_offre`, `description`, `date_limite_offre`), `statut` (en_attente / validee / refusee), `motif_refus`, `created_at`, `traitee_le` |
| `modification_entreprise` | `id_modification`, `id_entreprise`, `id_auteur`, la fiche proposée (`nom`… `numero`, `logo`), `statut` (en_attente / validee / refusee), `motif_refus`, `created_at`, `traitee_le` |

Règles appliquées par le serveur :

- une offre dont la date limite est passée est clôturée automatiquement ;
- supprimer une entreprise supprime ses offres, vérifie qu'il n'en reste aucune, puis supprime l'entreprise (transaction ; la clé étrangère est en `RESTRICT`) ;
- supprimer un compte conserve ses offres (`id_auteur` passe à NULL) ;
- une offre créée par une entreprise est « en attente » (badge « Nouvelle offre » dans Validations) : les étudiants ne voient que les offres validées ;
- modifier une offre déjà publiée crée une demande (table `modification_offre`, badge « Modification d'une offre publiée ») : l'école voit le comparatif actuel → proposé, et la version actuelle reste en ligne jusqu'à la validation ;
- une modification de fiche (et de logo) proposée par une entreprise n'est appliquée qu'à sa validation ;
- logo : PNG, JPEG ou WebP, 500 Ko maximum (pas de SVG).

| Commande | Rôle |
|---|---|
| `npm run db:migrate` | Crée une migration après une modification du schéma (dev) |
| `npm run db:seed` | Ajoute les données de démo manquantes (sans rien dupliquer) |
| `npm run db:reset` | Efface la base et la recrée (dev) |
| `npx prisma studio` | Explore la base dans le navigateur |

L'API est dans `app/api/` (`entreprises`, `offres`, `favoris`, `modifications`). Toutes les routes exigent une session ; ce qu'elles renvoient et autorisent dépend du rôle, vérifié côté serveur. Le chemin de la base peut être changé avec `DATABASE_URL` (par défaut `file:./prisma/campusconnect.db`).

En production, le déploiement applique les migrations (`prisma migrate deploy`) et le seed à chaque mise en ligne ; le fichier `.db` est conservé d'un déploiement à l'autre.

## Comptes et espaces

Tous les comptes sont créés par l'admin (`/gestion/comptes`). L'identifiant est le mail.

| Rôle | Espace | Ce qu'il peut faire |
|---|---|---|
| Étudiant | `/offres` | Chercher dans les offres validées, filtrer, mettre des offres en favori |
| Entreprise | `/entreprise` | Proposer des offres pour sa fiche et des modifications de sa fiche (logo compris) : tout est validé par l'école |
| École | `/gestion` | Gérer entreprises et offres, valider ou refuser les propositions (`/gestion/validations`) |
| Admin | `/gestion` | Comme l'école, et gérer les comptes |

Sur l'accueil, « Étudiant » mène à `/connexion/etudiant` ; « Entreprise » et « École » mènent à `/connexion`. Après connexion, chaque compte arrive dans l'espace de son rôle ; `proxy.ts` et le serveur empêchent d'entrer dans un autre espace.

Comptes de démo (créés par le seed) :

| Mail | Mot de passe | Rôle |
|---|---|---|
| `admin@campusconnect.fr` | `Admin2026!` | admin |
| `gestionnaire@campusconnect.fr` | `Gestion2026!` | école |
| `entreprise@campusconnect.fr` | `Entreprise2026!` | entreprise (TechNord) |
| `etudiant@campusconnect.fr` | `Etudiant2026!` | étudiant |

**Connexion rapide (présentation)** : les pages de connexion affichent un bouton par rôle qui connecte directement au compte de démo correspondant, sans identifiants. Elle est active en développement ; en production, ajouter `DEMO_CONNEXION=1` dans `.env.production` puis redéployer (et le retirer après la présentation).

Les mots de passe sont stockés hashés avec bcrypt. Change ceux des comptes de démo depuis `/gestion/comptes` si le site est utilisé pour de vrai.

La session est un cookie httpOnly signé (JWT). **En production, la variable `SESSION_SECRET` est obligatoire** (32 caractères minimum), par exemple dans `.env.production` sur le serveur :

```bash
echo "SESSION_SECRET=$(openssl rand -hex 32)" >> .env.production
```

En développement, un secret fixe est utilisé si elle est absente.

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production |
| `npm run start` | Lance le build de production |
| `npm run lint` | Vérifie le code (ESLint) |

## Structure

```
app/                  Pages et layout (App Router)
  globals.css         Couleurs et polices (tokens Tailwind)
  layout.tsx          Layout racine
  page.tsx            Page d'accueil (choix de l'espace)
  offres/             Espace étudiant : recherche et favoris
  entreprise/         Espace entreprise : fiche et offres (soumises à validation)
  gestion/            Espace école : entreprises, offres, validations, comptes (admin)
  connexion/          Connexion entreprise / école, et connexion/etudiant
  api/                API REST : entreprises, offres, favoris, modifications (Prisma)
proxy.ts              Aiguille chaque compte vers l'espace de son rôle
prisma/               Schéma, migrations et données de démo (seed.ts)
lib/db.ts             Client Prisma
lib/serveur/          Accès aux données et règles métier (côté serveur)
lib/auth/             Comptes, session (JWT) et contrôle d'accès
lib/roles.ts          Rôles et espace de chaque rôle
lib/api/              Appels à l'API depuis le navigateur
lib/                  Modèles, validation et helpers
components/           Composants React
public/logo/          Logo
docs/charte-graphique/ Charte graphique (Markdown, PDF, tokens)
.github/workflows/    Déploiement automatique
scripts/deploy.sh     Script exécuté sur le VPS
ecosystem.config.cjs  Configuration PM2
deploy/nginx/         Configuration Nginx
```

## Charte graphique

La charte complète (logo, couleurs, typographie, espacements, composants, ton) est dans [`docs/charte-graphique/`](docs/charte-graphique/README.md), avec sa version PDF et ses tokens en JSON.
Version en ligne : https://claude.ai/artifact/Q4naz5PdD1Xxdi7s3ZQTTz

En résumé :

- **Couleurs :** prune `#561243` pour les actions et les titres, corail `#FF6157` en accent (jamais pour du texte), fond de page `#F8F5F3`, cartes blanches, texte `#111111`.
- **Typographie :** Outfit (700) pour les titres, DM Sans (400 / 500 / 600) pour le reste.
- **Formes :** rayons de 8, 12 et 18 px ; grille de 4 px ; ombres seulement au survol.
- **Ton :** tutoiement, phrases courtes, verbe en premier sur les boutons, pas d'emoji.

## Déploiement

Chaque push sur `main` déclenche le workflow GitHub Actions `.github/workflows/deploy.yml` :

1. **Vérification :** `npm ci`, `npm run lint`, `npm run build`.
2. **Envoi :** le code est copié sur le VPS avec `rsync` (sans `node_modules`, `.next`, `.env` ni base de données).
3. **Mise en ligne :** `scripts/deploy.sh` installe les dépendances, build, puis relance l'application avec PM2 (`campusconnect`, port 3070). Nginx sert le domaine en HTTPS.

Secrets GitHub nécessaires : `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, `VPS_KNOWN_HOSTS`.
