import type { Metadata, Viewport } from "next";
import { Header, Footer } from "@/blocks";
import { JsonLd } from "@/ui/JsonLd";
import { MotionProvider } from "@/ui/MotionProvider";
import { SmoothScroll } from "@/ui/SmoothScroll";
import { orgJsonLd } from "@/lib/jsonld";
import { fontVars } from "@/lib/fonts";
import { SITE } from "@/content/site";
import { WebxToolbar } from "@fegno/webx-toolbar";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} | ${SITE.tagline}`, template: `%s | ${SITE.shortName}` },
  description: SITE.description,
  applicationName: SITE.name,
  openGraph: {
    type: "website",
    locale: SITE.locale,
    siteName: SITE.name,
    title: SITE.name,
    description: SITE.description,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: SITE.name }],
  },
  twitter: { card: "summary_large_image", title: SITE.name, description: SITE.description, images: ["/og.jpg"] },
  icons: SITE.logo ? { icon: SITE.logo } : undefined,
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: SITE.themeColor };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang={SITE.lang} className={fontVars}>
      <body className="min-h-dvh overflow-x-clip">
        {/* Dev, Vercel previews, `npm run preview` and the review site (WEBX_TOOLBAR=1). Renders nothing on the live site. */}
        <WebxToolbar project={process.env.WEBX_PROJECT ?? "webx-site"} />
        <JsonLd data={orgJsonLd()} />
        <SmoothScroll />
        <Header />
        <MotionProvider>
          <main id="main">{children}</main>
        </MotionProvider>
        <Footer />
      </body>
    </html>
  );
}
