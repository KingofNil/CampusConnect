# CampusConnect

Mini-CRM pour le service relations entreprises : centraliser les entreprises partenaires et leurs offres de stage.

Projet transversal EPSI Lille — B1 « Conception et développement d'une solution web ».

**Site :** https://campusconnect.halfnil.fr

## Stack

- [Next.js](https://nextjs.org/) 16 — frontend + routes API
- [Prisma](https://www.prisma.io/) — ORM *(à venir)*
- [SQLite](https://www.sqlite.org/) — base de données *(à venir)*
- [Tailwind CSS](https://tailwindcss.com/) v4 — styles

## Lancer le projet en local

Prérequis : Node.js 22 ou plus récent, et npm.

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:3000.

## Espace école : connexion

`/gestion` est réservé aux comptes connectés (identifiant = mail). Comptes de démo :

| Mail | Mot de passe | Rôle |
|---|---|---|
| `admin@campusconnect.fr` | `Admin2026!` | admin (gère aussi les comptes) |
| `gestionnaire@campusconnect.fr` | `Gestion2026!` | gestionnaire |

Les comptes sont gardés en mémoire côté serveur (`lib/auth/utilisateurs.ts`) en attendant la base : ceux créés depuis `/gestion/comptes` disparaissent au redémarrage. Les mots de passe sont hashés avec bcrypt.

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
  offres/             Espace étudiant : offres ouvertes, lecture seule
  gestion/            Espace école (connexion requise) : entreprises, offres, comptes
  connexion/          Page de connexion
proxy.ts              Redirige vers /connexion sans session valide
lib/auth/             Comptes, session (JWT) et contrôle d'accès
components/           Composants React
lib/                  Modèles, données en dur et helpers
lib/api/              Requêtes API (données en dur tant que NEXT_PUBLIC_API_URL n'est pas défini)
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
