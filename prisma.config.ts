import { defineConfig } from "prisma/config";

// Fichier SQLite par défaut : prisma/campusconnect.db (ignoré par Git et préservé
// par le déploiement). Surchargeable avec DATABASE_URL.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env.DATABASE_URL ?? "file:./prisma/campusconnect.db",
  },
});
