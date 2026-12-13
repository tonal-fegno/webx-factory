import type { ImageName } from "@/content/images";
import { Pic } from "@/ui/Pic";

/**
 * The product itself in a window, the way Linear and Vercel show it: a real screenshot inside simple app chrome
 * (three dots and an address or title). Use the client's real screenshots only. `browser` shows an address bar.
 */
export function AppFrame({
  image,
  alt,
  title,
  browser = false,
  priority,
  ratio = "aspect-[16/10]",
}: {
  image: ImageName;
  alt: string;
  title?: string;
  browser?: boolean;
  priority?: boolean;
  /** frame shape; the screenshot is cropped from its top. "" keeps the screenshot's own ratio */
  ratio?: string;
}) {
  return (
    <figure className="overflow-hidden rounded-[calc(var(--radius-card)*1.2)] border border-line bg-surface shadow-[0_40px_80px_-40px_rgb(0_0_0/0.5)]">
      <div aria-hidden className="flex items-center gap-3 border-b border-line px-4 py-3">
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-line" />
          <span className="size-2.5 rounded-full bg-line" />
          <span className="size-2.5 rounded-full bg-line" />
        </span>
        {title &&
          (browser ? (
            <span className="mx-auto w-1/2 truncate rounded-full bg-surface-2 px-4 py-1 text-center text-xs text-muted">{title}</span>
          ) : (
            <span className="text-xs text-muted">{title}</span>
          ))}
      </div>
      <Pic name={image} alt={alt} priority={priority} sizes="(min-width: 1280px) 1200px, 100vw" className={`block w-full object-cover object-top ${ratio}`} />
    </figure>
  );
}
