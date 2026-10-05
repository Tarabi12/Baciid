-- DropForeignKey
ALTER TABLE "HostingProduct" DROP CONSTRAINT "HostingProduct_packageId_fkey";

-- AlterTable
ALTER TABLE "HostingProduct" ALTER COLUMN "packageId" DROP NOT NULL;

-- CreateTable
CREATE TABLE "ProviderEvent" (
    "id" TEXT NOT NULL,
    "provider" TEXT NOT NULL DEFAULT '20i',
    "action" TEXT NOT NULL,
    "target" TEXT,
    "ok" BOOLEAN NOT NULL,
    "message" TEXT,
    "actorId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProviderEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ProviderEvent_createdAt_idx" ON "ProviderEvent"("createdAt");

-- CreateIndex
CREATE INDEX "ProviderEvent_target_idx" ON "ProviderEvent"("target");

-- AddForeignKey
ALTER TABLE "HostingProduct" ADD CONSTRAINT "HostingProduct_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "HostingPackage"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- Supabase: keep the table private to the API (Prisma connects as owner).
ALTER TABLE "ProviderEvent" ENABLE ROW LEVEL SECURITY;
