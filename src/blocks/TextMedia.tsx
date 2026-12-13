import type { ReactNode } from "react";
import type { ImageName } from "@/content/images";
import { Pic } from "@/ui/Pic";
import { Reveal } from "@/ui/Reveal";
import { Eyebrow } from "@/ui/Eyebrow";

/**
 * Story / about / service detail: text on one side, image on the other.
 * imageStyle "glow" fades the photo edges over a soft accent glow (good for studio shots on plain backgrounds);
 * "frame" is a clean rounded crop.
 */
export function TextMedia({
  id,
  eyebrow,
  title,
  body,
  points,
  image,
  imageAlt,
  side = "right",
  imageStyle = "frame",
  headingLevel = 2,
  children,
}: {
  id?: string;
  eyebrow?: string;
  title: ReactNode;
  body?: ReactNode;
  points?: readonly string[];
  image: ImageName;
  imageAlt: string;
  side?: "left" | "right";
  imageStyle?: "frame" | "glow";
  headingLevel?: 2 | 3;
  children?: ReactNode;
}) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
      <Reveal className={`lg:col-span-7 ${side === "left" ? "lg:order-2" : ""}`}>
        {eyebrow && <Eyebrow className="mb-6">{eyebrow}</Eyebrow>}
        <H id={id} className="text-3xl font-medium leading-[1.2] sm:text-4xl lg:text-5xl">
          {title}
        </H>
        {body && <div className="mt-8 max-w-xl space-y-4 text-lg leading-relaxed text-muted">{body}</div>}
        {points && points.length > 0 && (
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {points.map((p) => (
              <li key={p} className="flex gap-3">
                <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        )}
        {children && <div className="mt-10">{children}</div>}
      </Reveal>
      <Reveal delay={0.12} className={`relative lg:col-span-5 ${side === "left" ? "lg:order-1" : ""}`}>
        {imageStyle === "glow" ? (
          <div className="relative mx-auto max-w-md">
            <span aria-hidden className="absolute inset-x-8 bottom-10 top-16 -z-10 rounded-full bg-accent/25 blur-3xl" />
            <Pic name={image} alt={imageAlt} sizes="(min-width: 1024px) 40vw, 90vw" className="fade-edges h-auto w-full" />
          </div>
        ) : (
          <div className="overflow-hidden rounded-[var(--radius-card)] bg-surface-2">
            <Pic name={image} alt={imageAlt} sizes="(min-width: 1024px) 40vw, 90vw" className="aspect-[4/5] h-full w-full object-cover" />
          </div>
        )}
      </Reveal>
    </div>
  );
}
