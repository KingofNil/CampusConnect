import "server-only";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@/lib/generated/prisma/client";

// Client Prisma unique. En développement, le rechargement à chaud recrée les
// modules : on garde l'instance sur globalThis pour ne pas ouvrir une connexion
// SQLite à chaque modification de fichier.
const URL_BASE = process.env.DATABASE_URL ?? "file:./prisma/campusconnect.db";

const globalPourPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalPourPrisma.prisma ??
  new PrismaClient({ adapter: new PrismaBetterSqlite3({ url: URL_BASE }) });

if (process.env.NODE_ENV !== "production") globalPourPrisma.prisma = prisma;
