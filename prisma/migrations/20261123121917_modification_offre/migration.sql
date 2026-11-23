-- CreateTable
CREATE TABLE "modification_offre" (
    "id_modification_offre" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "id_offre" INTEGER NOT NULL,
    "id_auteur" INTEGER,
    "titre" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "statut_offre" TEXT NOT NULL,
    "description" TEXT,
    "date_limite_offre" DATETIME,
    "statut" TEXT NOT NULL DEFAULT 'en_attente',
    "motif_refus" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "traitee_le" DATETIME,
    CONSTRAINT "modification_offre_id_offre_fkey" FOREIGN KEY ("id_offre") REFERENCES "offre" ("id_offre") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "modification_offre_id_auteur_fkey" FOREIGN KEY ("id_auteur") REFERENCES "utilisateurs" ("id_utilisateurs") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "modification_offre_statut_idx" ON "modification_offre"("statut");

-- CreateIndex
CREATE INDEX "modification_offre_id_offre_idx" ON "modification_offre"("id_offre");
