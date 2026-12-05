-- Which website form sent the inquiry: "contact" (/contact) or "demo" (/request-demo).
ALTER TABLE "ContactInquiry" ADD COLUMN "source" TEXT NOT NULL DEFAULT 'contact';

-- Demo requests were stored with service = 'Demo request' until now.
UPDATE "ContactInquiry" SET "source" = 'demo' WHERE "service" = 'Demo request';

CREATE INDEX "ContactInquiry_source_createdAt_idx" ON "ContactInquiry"("source", "createdAt");
