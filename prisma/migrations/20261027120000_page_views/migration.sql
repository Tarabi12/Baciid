-- CreateTable
CREATE TABLE "PageView" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "path" TEXT NOT NULL,
    "visitor" TEXT NOT NULL,
    "country" TEXT,
    "referrer" TEXT,
    "source" TEXT,
    "device" TEXT,
    "browser" TEXT,

    CONSTRAINT "PageView_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PageView_createdAt_idx" ON "PageView"("createdAt");

-- Supabase: keep the table private to the API (Prisma connects as owner).
ALTER TABLE "PageView" ENABLE ROW LEVEL SECURITY;
