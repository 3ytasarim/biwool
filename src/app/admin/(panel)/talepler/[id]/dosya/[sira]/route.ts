import { requireAdmin } from "@/lib/auth/guard";
import { prisma } from "@/lib/db";
import { filesOf, readRequestFile } from "@/lib/request-files";

/** Form ekini indirir (yalnızca oturum açmış yönetici). Tarayıcıda çalıştırılmaz, her zaman dosya olarak iner. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string; sira: string }> }) {
  await requireAdmin();
  const { id, sira } = await params;
  const row = await prisma.contactRequest.findUnique({ where: { id }, select: { files: true } });
  const file = filesOf(row?.files)[Number(sira)];
  const data = file ? await readRequestFile(file.key) : null;
  if (!data) return new Response("Bulunamadı", { status: 404 });
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": file.type,
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(file.name).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16)}`)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
