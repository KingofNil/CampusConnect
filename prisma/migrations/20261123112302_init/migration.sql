-- CreateTable
CREATE TABLE "entreprise" (
    "id_entreprise" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nom" TEXT NOT NULL,
    "secteur" TEXT,
    "ville" TEXT,
    "site_web" TEXT,
    "mail_entreprise" TEXT,
    "numero" TEXT
);

-- CreateTable
CREATE TABLE "offre" (
    "id_offre" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "titre" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "statut" TEXT NOT NULL DEFAULT 'ouverte',
    "description" TEXT,
    "date_limite_offre" DATETIME,
    "id_entreprise" INTEGER NOT NULL,
    "id_auteur" INTEGER,
    CONSTRAINT "offre_id_entreprise_fkey" FOREIGN KEY ("id_entreprise") REFERENCES "entreprise" ("id_entreprise") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "offre_id_auteur_fkey" FOREIGN KEY ("id_auteur") REFERENCES "utilisateurs" ("id_utilisateurs") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "utilisateurs" (
    "id_utilisateurs" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "prenom" TEXT,
    "nom_utilisateurs" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "role_utilisateurs" TEXT NOT NULL,
    "mdp" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE INDEX "offre_id_entreprise_idx" ON "offre"("id_entreprise");

-- CreateIndex
CREATE INDEX "offre_statut_idx" ON "offre"("statut");

-- CreateIndex
CREATE UNIQUE INDEX "utilisateurs_email_key" ON "utilisateurs"("email");
