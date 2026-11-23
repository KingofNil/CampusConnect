#!/usr/bin/env bash
# Exécuté sur le VPS par le workflow GitHub Actions après l'envoi du code.
set -euo pipefail

cd /home/half/campusconnect

echo "==> Installation des dépendances (génère aussi le client Prisma)"
npm ci --no-audit --no-fund

# Base SQLite : prisma/campusconnect.db (préservée par le rsync, voir deploy.yml).
echo "==> Base de données : migrations"
npx prisma migrate deploy

echo "==> Base de données : données de démo (seulement si les tables sont vides)"
npx prisma db seed

echo "==> Build"
npm run build

echo "==> (Re)démarrage PM2"
pm2 startOrReload ecosystem.config.cjs --update-env
pm2 save

echo "==> Vérification"
for i in $(seq 1 10); do
  if curl -fsS -o /dev/null http://127.0.0.1:3070; then
    echo "OK : CampusConnect répond sur le port 3070"
    exit 0
  fi
  sleep 2
done
echo "ERREUR : l'application ne répond pas" >&2
pm2 logs campusconnect --lines 30 --nostream
exit 1
