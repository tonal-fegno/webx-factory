import { SITE } from "@/content/site";

/**
 * Brand mark. Put the client's logo at public/img/logo.svg (preferred) or set SITE.logo.
 * Until then a monogram from the business name is rendered, so the template never shows a broken image.
 */
export function Logo({ size = 40, className = "" }: { size?: number; className?: string }) {
  if (SITE.logo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={SITE.logo} alt="" width={size} height={size} className={`shrink-0 ${className}`} style={{ width: size, height: size }} />;
  }
  return (
    <span
      aria-hidden
      className={`display inline-flex shrink-0 items-center justify-center rounded-full bg-accent text-on-accent ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.45 }}
    >
      {SITE.shortName.charAt(0)}
    </span>
  );
}
