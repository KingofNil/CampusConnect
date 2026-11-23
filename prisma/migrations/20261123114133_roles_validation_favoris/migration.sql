-- AlterTable
ALTER TABLE "entreprise" ADD COLUMN "logo" BLOB;
ALTER TABLE "entreprise" ADD COLUMN "logo_maj" DATETIME;
ALTER TABLE "entreprise" ADD COLUMN "logo_type" TEXT;

-- CreateTable
CREATE TABLE "favori" (
    "id_utilisateurs" INTEGER NOT NULL,
    "id_offre" INTEGER NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY ("id_utilisateurs", "id_offre"),
    CONSTRAINT "favori_id_utilisateurs_fkey" FOREIGN KEY ("id_utilisateurs") REFERENCES "utilisateurs" ("id_utilisateurs") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "favori_id_offre_fkey" FOREIGN KEY ("id_offre") REFERENCES "offre" ("id_offre") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "modification_entreprise" (
    "id_modification" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "id_entreprise" INTEGER NOT NULL,
    "id_auteur" INTEGER,
    "nom" TEXT NOT NULL,
    "secteur" TEXT,
    "ville" TEXT,
    "site_web" TEXT,
    "mail_entreprise" TEXT,
    "numero" TEXT,
    "logo" BLOB,
    "logo_type" TEXT,
    "statut" TEXT NOT NULL DEFAULT 'en_attente',
    "motif_refus" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "traitee_le" DATETIME,
    CONSTRAINT "modification_entreprise_id_entreprise_fkey" FOREIGN KEY ("id_entreprise") REFERENCES "entreprise" ("id_entreprise") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "modification_entreprise_id_auteur_fkey" FOREIGN KEY ("id_auteur") REFERENCES "utilisateurs" ("id_utilisateurs") ON DELETE SET NULL ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_offre" (
    "id_offre" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "titre" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "statut" TEXT NOT NULL DEFAULT 'ouverte',
    "description" TEXT,
    "date_limite_offre" DATETIME,
    "statut_validation" TEXT NOT NULL DEFAULT 'validee',
    "motif_refus" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_entreprise" INTEGER NOT NULL,
    "id_auteur" INTEGER,
    CONSTRAINT "offre_id_entreprise_fkey" FOREIGN KEY ("id_entreprise") REFERENCES "entreprise" ("id_entreprise") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "offre_id_auteur_fkey" FOREIGN KEY ("id_auteur") REFERENCES "utilisateurs" ("id_utilisateurs") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_offre" ("date_limite_offre", "description", "id_auteur", "id_entreprise", "id_offre", "statut", "titre", "type") SELECT "date_limite_offre", "description", "id_auteur", "id_entreprise", "id_offre", "statut", "titre", "type" FROM "offre";
DROP TABLE "offre";
ALTER TABLE "new_offre" RENAME TO "offre";
CREATE INDEX "offre_id_entreprise_idx" ON "offre"("id_entreprise");
CREATE INDEX "offre_statut_idx" ON "offre"("statut");
CREATE INDEX "offre_statut_validation_idx" ON "offre"("statut_validation");
CREATE TABLE "new_utilisateurs" (
    "id_utilisateurs" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "prenom" TEXT,
    "nom_utilisateurs" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "role_utilisateurs" TEXT NOT NULL,
    "mdp" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_entreprise" INTEGER,
    CONSTRAINT "utilisateurs_id_entreprise_fkey" FOREIGN KEY ("id_entreprise") REFERENCES "entreprise" ("id_entreprise") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_utilisateurs" ("created_at", "email", "id_utilisateurs", "mdp", "nom_utilisateurs", "prenom", "role_utilisateurs") SELECT "created_at", "email", "id_utilisateurs", "mdp", "nom_utilisateurs", "prenom", "role_utilisateurs" FROM "utilisateurs";
DROP TABLE "utilisateurs";
ALTER TABLE "new_utilisateurs" RENAME TO "utilisateurs";
CREATE UNIQUE INDEX "utilisateurs_email_key" ON "utilisateurs"("email");
CREATE INDEX "utilisateurs_id_entreprise_idx" ON "utilisateurs"("id_entreprise");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "modification_entreprise_statut_idx" ON "modification_entreprise"("statut");

-- Données : l'ancien rôle « gestionnaire » devient « ecole ».
UPDATE "utilisateurs" SET "role_utilisateurs" = 'ecole' WHERE "role_utilisateurs" = 'gestionnaire';
