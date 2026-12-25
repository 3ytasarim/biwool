import "server-only";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };

/** .env'de DATABASE_URL yazılı mı? Boşken site varsayılan içerikle çalışır, panel ve formlar kapalıdır. */
export const hasDatabase = Boolean(process.env.DATABASE_URL?.trim());

function createPrismaClient() {
  // pg bugün sslmode=require'ı zaten verify-full gibi uyguluyor; açıkça yazarak aynı (sertifika doğrulamalı)
  // davranış korunur ve pg'nin gelecek sürümündeki anlam değişikliğinden etkilenilmez.
  const connectionString = process.env.DATABASE_URL?.replace(/sslmode=require\b/, "sslmode=verify-full");
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }), transactionOptions: { maxWait: 10_000 } });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

/**
 * Sitenin okuma sorguları: veritabanı henüz bağlanmamışsa ya da tablolar kurulmamışsa (P2021) varsayılan döner.
 * Diğer hatalar yutulmaz; ISR son sağlam sayfayı sunmaya devam eder.
 */
export async function readOr<T>(fallback: T, query: () => Promise<T>): Promise<T> {
  if (!hasDatabase) return fallback;
  try {
    return await query();
  } catch (e) {
    if ((e as { code?: string }).code === "P2021") return fallback;
    throw e;
  }
}
