import Image, { type ImageProps } from "next/image";

const OPTIMIZABLE_HOSTS = [
  "images.unsplash.com",
  "plus.unsplash.com",
  "images.pexels.com",
  "res.cloudinary.com",
];

/**
 * O next/image só optimiza domínios autorizados em next.config.ts.
 * Para URLs externas arbitrárias (introduzidas no painel), usamos unoptimized.
 */
export function canOptimizeImage(src: string) {
  if (!src) return false;
  if (src.startsWith("/")) return true;
  try {
    const host = new URL(src).hostname;
    return OPTIMIZABLE_HOSTS.includes(host) || host.endsWith(".supabase.co");
  } catch {
    return false;
  }
}

export function SmartImage({ src, alt, ...props }: ImageProps) {
  const source = typeof src === "string" ? src : "";
  return <Image src={src} alt={alt} unoptimized={!canOptimizeImage(source)} {...props} />;
}
