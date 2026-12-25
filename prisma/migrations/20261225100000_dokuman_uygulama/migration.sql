-- AlterTable
ALTER TABLE "SiteSetting" ADD COLUMN "gaMeasurementId" TEXT;

-- AlterTable
ALTER TABLE "BlogPost" ADD COLUMN "reviewer" TEXT;

-- AlterTable
ALTER TABLE "ContactRequest" ADD COLUMN "submissionKey" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "ContactRequest_submissionKey_key" ON "ContactRequest"("submissionKey");
