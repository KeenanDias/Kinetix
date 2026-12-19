import { cn } from "@/lib/format";
import { PHOTOS, type PhotoName } from "@/lib/photos";

/**
 * A drop-in photo as AVIF with a JPEG fallback. Images aren't optimized by the host, so the files
 * in public/photos are already sized. `priority` is for the one photo at the top of a page.
 */
export function Photo({
  name,
  className,
  priority = false,
  decorative = false,
}: {
  name: PhotoName;
  className?: string;
  priority?: boolean;
  /** True when the photo is only atmosphere next to text that says the same thing. */
  decorative?: boolean;
}) {
  const p = PHOTOS[name];
  return (
    <picture>
      <source type="image/avif" srcSet={`/photos/${name}.avif`} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/photos/${name}.jpg`}
        alt={decorative ? "" : p.alt}
        width={p.width}
        height={p.height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding={priority ? "sync" : "async"}
        style={{ objectPosition: p.focus }}
        className={cn("size-full object-cover", className)}
      />
    </picture>
  );
}
