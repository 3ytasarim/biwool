import "dotenv/config";
import { defineConfig } from "prisma/config";

// Prisma CLI (migrate/studio) doğrudan (pooler'sız) bağlantı ister. DIRECT_URL boşsa Neon'un pooler adresinden
// ("…-pooler.…") doğrudan adres türetilir; başka sağlayıcılarda DATABASE_URL aynen kullanılır.
const url = process.env.DIRECT_URL || (process.env.DATABASE_URL ?? "").replace(/-pooler(?=\.[^/]*neon\.tech)/, "");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url },
});
