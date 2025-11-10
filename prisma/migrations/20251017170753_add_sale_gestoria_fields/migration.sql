-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Sale" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "vehicleId" TEXT NOT NULL,
    "clientName" TEXT NOT NULL,
    "clientEmail" TEXT,
    "clientPhone" TEXT NOT NULL,
    "clientAddress" TEXT,
    "salePrice" DECIMAL NOT NULL,
    "paymentMethod" TEXT NOT NULL,
    "downPayment" DECIMAL,
    "installments" INTEGER,
    "installmentAmount" DECIMAL,
    "saleDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notes" TEXT,
    "registrationOffice" TEXT,
    "registrationNumber" TEXT,
    "financingStatus" TEXT NOT NULL DEFAULT 'NO',
    "outstandingAmount" DECIMAL,
    "outstandingDate" DATETIME,
    "seller" TEXT,
    "tradeInVehicle" TEXT,
    "tradeInPlate" TEXT,
    "verificationStatus" TEXT,
    "transferStatus" TEXT NOT NULL DEFAULT 'PENDIENTE',
    "responsiblePerson" TEXT,
    "priority" TEXT NOT NULL DEFAULT 'NORMAL',
    "entityId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "deletedAt" DATETIME,
    CONSTRAINT "Sale_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "Vehicle" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Sale_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "Entity" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Sale_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Sale" ("clientAddress", "clientEmail", "clientName", "clientPhone", "createdAt", "deletedAt", "downPayment", "entityId", "id", "installmentAmount", "installments", "notes", "paymentMethod", "saleDate", "salePrice", "updatedAt", "userId", "vehicleId") SELECT "clientAddress", "clientEmail", "clientName", "clientPhone", "createdAt", "deletedAt", "downPayment", "entityId", "id", "installmentAmount", "installments", "notes", "paymentMethod", "saleDate", "salePrice", "updatedAt", "userId", "vehicleId" FROM "Sale";
DROP TABLE "Sale";
ALTER TABLE "new_Sale" RENAME TO "Sale";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
