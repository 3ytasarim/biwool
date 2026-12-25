-- Yeni iletişim formu: yalnızca ekleme (mevcut kayıtlar değişmez).
ALTER TYPE "RequestType" ADD VALUE 'TECHNICAL';
ALTER TYPE "RequestType" ADD VALUE 'DOCUMENT';

ALTER TABLE "ContactRequest"
  ALTER COLUMN "email" DROP NOT NULL,
  ADD COLUMN "phone" TEXT,
  ADD COLUMN "city" TEXT,
  ADD COLUMN "quantity" TEXT,
  ADD COLUMN "subject" TEXT,
  ADD COLUMN "files" JSONB;
