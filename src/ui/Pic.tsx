import { IMAGES, type ImageName } from "@/content/images";

type Props = {
  name: ImageName;
  alt: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
};

/** Responsive <picture> with AVIF + WebP sources generated at build-prep time. */
export function Pic({ name, alt, sizes = "100vw", className, priority }: Props) {
  const img = IMAGES[name];
  const set = (ext: string) => img.widths.map((w) => `/img/${name}-${w}.${ext} ${Math.min(w, img.w)}w`).join(", ");
  const fallback = `/img/${name}-${img.widths[img.widths.length - 1]}.webp`;
  return (
    <picture>
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
      <img
        src={fallback}
        alt={alt}
        width={img.w}
        height={img.h}
        sizes={sizes}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className={className}
      />
    </picture>
  );
}
