import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Footer, Header } from "@/blocks";

// Catalogue of header and footer variants. Pick one of each per site in LAYOUT (src/content/site.ts).
export const metadata: Metadata = { title: "Header and footer variants", robots: { index: false, follow: false } };

function Label({ name, note }: { name: string; note: string }) {
  return (
    <div className="border-y border-accent/40 bg-bg px-5 py-2 font-mono text-xs text-accent-ink sm:px-8">
      {name} <span className="text-muted">{note}</span>
    </div>
  );
}

export default function Chrome(): ReactNode {
  return (
    <>
      <section aria-labelledby="ch-title" className="mx-auto max-w-7xl px-5 pb-16 pt-36 sm:px-8">
        <h1 id="ch-title" className="display text-6xl sm:text-8xl">Headers and footers</h1>
        <p className="mt-6 max-w-2xl text-lg text-muted">
          Set one of each in <code>LAYOUT</code> in <code>src/content/site.ts</code>. A NAV item with <code>menu</code> opens a panel of picture cards (try Services).
        </p>
      </section>
      <Label name={'LAYOUT.header = "classic"'} note="logo left, links right · default" />
      <Header variant="classic" inline />
      <div className="h-24" />
      <Label name={'LAYOUT.header = "centre"'} note="links on the page axis · software, services" />
      <Header variant="centre" inline />
      <div className="h-24" />
      <Label name={'LAYOUT.header = "split"'} note="links left, name centred · places, shops, studios" />
      <Header variant="split" inline />
      <div className="h-24" />
      <Label name={'LAYOUT.footer = "columns"'} note="default" />
      <Footer variant="columns" demo />
      <Label name={'LAYOUT.footer = "name"'} note="the name huge across the page · products, services" />
      <Footer variant="name" demo />
      <Label name={'LAYOUT.footer = "statement"'} note="one big line + button on a raised slab · software" />
      <Footer variant="statement" demo statement="Start your first week free." />
      <Label name={'LAYOUT.footer = "visit"'} note="address, hours, way there · places (falls back to columns without SITE.address)" />
      <Footer
        variant="visit"
        demo
        sample={{
          address: { street: "12 Sample Street", locality: "Area, City", region: "", postcode: "", country: "", mapUrl: "https://maps.google.com" },
          hours: [
            { days: "Mon–Fri", time: "07:00–19:00" },
            { days: "Sat", time: "08:00–14:00" },
          ],
        }}
      />
    </>
  );
}
