// ─────────────────────────────────────────────────────────────────────────────
// SINGLE SOURCE OF TRUTH FOR SITE CONTENT.
// The brief-to-plan skill fills this file from the client brief.
// Rule: never invent facts. Anything the client has not given stays `null`
// (or an empty array) and the blocks hide or soften it until it is filled.
//
// The content below is SAMPLE content for a fictional clinic ("Cedar Physio")
// so the starter renders end to end. Replace all of it on a real project.
// ─────────────────────────────────────────────────────────────────────────────
import type { ImageName } from "./images";

export const SITE = {
  name: "Cedar Physio & Movement",
  shortName: "Cedar Physio",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com",
  lang: "en",
  locale: "en_US",
  tagline: "Move without pain again",
  description:
    "Physiotherapy, sports rehab and guided movement classes. One-to-one care from experienced physiotherapists, with a clear plan from your first visit.",
  // schema.org type for JSON-LD. LocalBusiness subtypes: https://schema.org/LocalBusiness
  schemaType: "MedicalBusiness",
  founded: 2019 as number | null,
  email: "hello@example.com",
  phone: "+1 555 0100" as string | null, // null hides every phone link
  phoneHref: "tel:+15550100" as string | null,
  logo: null as string | null, // e.g. "/img/logo.svg"
  // Waiting on client (null = not given yet):
  address: null as null | { street: string; locality: string; region: string; postcode: string; country: string; mapUrl?: string },
  hours: null as null | { days: string; time: string }[],
  socials: [] as { label: string; href: string }[],
  // Form service key (Web3Forms). Without it the contact form falls back to mailto.
  formKey: process.env.NEXT_PUBLIC_WEB3FORMS_KEY ?? "",
  themeColor: "#0a0a0a",
} as const;

export type MenuCard = { href: string; label: string; line?: string; image?: ImageName; price?: string };
export type NavItem = { href: string; label: string; menu?: MenuCard[] };

// A NAV item with `menu` opens a panel of picture cards on desktop (rooms, programmes, products) and lists them in the mobile menu.
export const NAV: NavItem[] = [
  { href: "/about/", label: "About" },
  {
    href: "/services/",
    label: "Services",
    menu: [
      { href: "/services/#physio", label: "Physiotherapy", line: "One-to-one care", image: "service-1" },
      { href: "/services/#sports", label: "Sports Rehab", line: "Back to your sport", image: "service-2" },
      { href: "/services/#classes", label: "Movement Classes", line: "Six people a class", image: "service-3" },
    ],
  },
  { href: "/contact/", label: "Contact" },
];

/**
 * Site chrome. header: "classic" (logo left, links right) · "centre" (links on the page axis) · "split" (links left, name centred:
 * places, shops, studios). footer: "columns" · "name" (the name set huge) · "visit" (address, hours, way there: places) ·
 * "statement" (one big line + button on a raised slab: software).
 * eyebrow: "rule" (short accent line) · "dot" (small accent dot). sections: "banded" (bg/surface bands, optional rules) ·
 * "seamless" (one background, no divider lines: dark, photo-led sites; space and photos separate the sections).
 */
export const LAYOUT: {
  header: "classic" | "centre" | "split";
  footer: "columns" | "name" | "visit" | "statement";
  eyebrow: "rule" | "dot";
  sections: "banded" | "seamless";
} = {
  header: "classic",
  footer: "columns",
  eyebrow: "rule",
  sections: "banded",
};

export const PRIMARY_CTA = { href: "/contact/#enquire", label: "Book a visit" } as const;

export const HERO = {
  eyebrow: "Physiotherapy · Sports rehab · Movement",
  lines: ["Move without", "pain", "again"],
  outlineLine: 2, // which line (0-based) renders as outline text in the spotlight variant
  lead: "Hands-on physiotherapy and guided movement classes, with a clear plan from your very first visit.",
  image: "hero-cutout" as ImageName,
  imageAlt: "Physiotherapist demonstrating a mobility stretch",
};

export const STATS = [
  { value: "12k+", label: "Sessions delivered" },
  { value: "4.9", label: "Average review score" },
  { value: "8", label: "Senior physiotherapists" },
  { value: "48h", label: "Typical wait for a first visit" },
];

export const FEATURES = [
  { mark: "01", title: "Assess", body: "A full movement assessment on day one, so treatment targets the cause, not just the symptom." },
  { mark: "02", title: "Treat", body: "Hands-on therapy, dry needling and taping where it helps, always explained before we start." },
  { mark: "03", title: "Strengthen", body: "A short home programme you can actually stick to, built around your week." },
  { mark: "04", title: "Stay well", body: "Small-group movement classes to keep you strong once the pain has gone." },
];

export const SERVICES = [
  {
    slug: "physio",
    name: "Physiotherapy",
    tag: "One-to-one",
    image: "service-1" as ImageName,
    summary: "Back, neck, shoulder and joint pain treated with hands-on care and a clear recovery plan.",
    points: ["Full assessment and diagnosis", "Manual therapy and dry needling", "Home exercise programme", "Progress reviews"],
  },
  {
    slug: "sports",
    name: "Sports Rehab",
    tag: "Athletes",
    image: "service-2" as ImageName,
    summary: "Return to sport safely after injury, with strength testing and staged loading.",
    points: ["Injury screening", "Strength and power testing", "Return-to-play plans", "Taping and bracing"],
  },
  {
    slug: "classes",
    name: "Movement Classes",
    tag: "Small groups",
    image: "service-3" as ImageName,
    summary: "Low-impact classes for mobility, balance and core strength. Six people per class, maximum.",
    points: ["Mobility and stretching", "Balance and posture", "Core strength", "Breathing and recovery"],
  },
];

export const STEPS = [
  { label: "Week 1", title: "Assess", body: "We find the cause and agree goals with you." },
  { label: "Weeks 2–4", title: "Calm", body: "Reduce pain and restore range of motion." },
  { label: "Weeks 4–8", title: "Build", body: "Load the area progressively and rebuild strength." },
  { label: "Ongoing", title: "Maintain", body: "Classes and check-ins so it doesn't come back." },
];

export const TEAM = [
  { name: "Dr. Jane Doe", role: "Lead physiotherapist", note: "Sports & spine", image: "team-1" as ImageName },
  { name: "Sam Lee", role: "Physiotherapist", note: "Shoulder & knee", image: "team-2" as ImageName },
  { name: "Priya Nair", role: "Movement coach", note: "Classes", image: "team-3" as ImageName },
  { name: "Alex Kim", role: "Physiotherapist", note: "Post-surgery rehab", image: "team-4" as ImageName },
];

export const GALLERY: { image: ImageName; alt: string }[] = [
  { image: "gallery-1", alt: "Treatment room with natural light" },
  { image: "gallery-2", alt: "Movement class in progress" },
  { image: "gallery-3", alt: "Physiotherapist guiding a knee exercise" },
  { image: "gallery-4", alt: "Reception area" },
];

export const BADGES: { image: ImageName; alt: string }[] = [];

// Testimonials only from the client, with permission. Empty = block hidden.
export const TESTIMONIALS: { quote: string; name: string; context?: string }[] = [];

export const FAQ = [
  { q: "Do I need a referral?", a: "No. You can book directly. If you have a referral from your doctor, bring it along." },
  { q: "What should I wear?", a: "Comfortable clothes that let us see and move the area we are treating." },
  { q: "How long is a session?", a: "First visits are 60 minutes. Follow-ups are 30 or 45 minutes." },
  { q: "Can I claim on insurance?", a: "Most private health plans cover physiotherapy. We can give you an itemised receipt." },
];

// Stand-in photographs (e.g. Wikimedia Commons) used until the client's own arrive. Shown as one credits line in the footer.
export const PHOTO_CREDITS: { by: string; licence: string; page: string }[] = [];
