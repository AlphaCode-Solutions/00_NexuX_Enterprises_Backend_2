-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name_or_social_reason" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "country" TEXT,
    "icon" TEXT,
    "role" TEXT NOT NULL DEFAULT 'user',
    "branch" TEXT,
    "phone" TEXT,
    "hireDate" DATETIME,
    "salary" DECIMAL,
    "commissionRate" DECIMAL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "entityId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" DATETIME,
    CONSTRAINT "User_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "Entity" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_User" ("country", "createdAt", "deletedAt", "email", "entityId", "icon", "id", "name_or_social_reason", "password") SELECT "country", "createdAt", "deletedAt", "email", "entityId", "icon", "id", "name_or_social_reason", "password" FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
