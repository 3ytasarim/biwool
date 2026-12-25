import Image from "next/image";
import { getImageMeta } from "@/lib/seo/image-meta";

/** Görseli gerçek ölçüleriyle basar; boyutlandırma ve oran sayfanın CSS'inden gelir. */
export async function Pic({ src, alt, sizes, className, priority }: { src: string; alt: string; sizes: string; className?: string; priority?: boolean }) {
  if (!src) return null;
  const m = await getImageMeta(src);
  return <Image src={src} alt={alt} width={m?.width ?? 1536} height={m?.height ?? 1024} sizes={sizes} quality={82} className={className} priority={priority} />;
}
