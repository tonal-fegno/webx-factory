import { SITE } from "@/content/site";

/** Organization / LocalBusiness JSON-LD for the root layout. Only emits fields the client actually gave. */
export function orgJsonLd() {
  const a = SITE.address;
  return {
    "@context": "https://schema.org",
    "@type": SITE.schemaType,
    "@id": `${SITE.url}/#org`,
    name: SITE.name,
    alternateName: SITE.shortName,
    description: SITE.description,
    url: SITE.url,
    image: `${SITE.url}/og.jpg`,
    ...(SITE.logo ? { logo: `${SITE.url}${SITE.logo}` } : {}),
    email: SITE.email,
    ...(SITE.phone ? { telephone: SITE.phone } : {}),
    ...(SITE.founded ? { foundingDate: String(SITE.founded) } : {}),
    slogan: SITE.tagline,
    sameAs: SITE.socials.map((s) => s.href),
    ...(a
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: a.street,
            addressLocality: a.locality,
            addressRegion: a.region,
            postalCode: a.postcode,
            addressCountry: a.country,
          },
        }
      : {}),
  };
}

/** Per-page metadata helper: title, description, canonical and OG in one call. */
export function pageMeta(path: string, title: string, description: string) {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, images: [{ url: "/og.jpg", width: 1200, height: 630, alt: SITE.name }] },
  };
}
