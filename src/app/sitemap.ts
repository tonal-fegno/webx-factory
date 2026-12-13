import type { MetadataRoute } from "next";
import { NAV, SITE } from "@/content/site";

export const dynamic = "force-static";

// Built from NAV so new pages are not forgotten. Add pages that are not in NAV to EXTRA.
const EXTRA: string[] = [];

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["/", ...NAV.map((n) => n.href), ...EXTRA];
  return routes.map((r) => ({ url: `${SITE.url}${r}`, changeFrequency: "monthly", priority: r === "/" ? 1 : 0.7 }));
}
