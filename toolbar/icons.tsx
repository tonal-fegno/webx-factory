const P = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", "aria-hidden": true } as const;

export const Icon = {
  feedback: <svg {...P}><path d="M4 5h16v11H9l-5 4z" /><path d="M9 10h6" /></svg>,
  console: <svg {...P}><path d="M4 17l5-5-5-5" /><path d="M12 19h8" /></svg>,
  speed: <svg {...P}><path d="M12 14l4-6" /><path d="M3.5 18a9 9 0 1 1 17 0" /></svg>,
  images: <svg {...P}><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="10" r="1.6" /><path d="M21 16l-5-5-8 8" /></svg>,
  seo: <svg {...P}><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.5-4.5" /></svg>,
  a11y: <svg {...P}><circle cx="12" cy="4.5" r="1.6" /><path d="M5 8l7 1.5L19 8" /><path d="M12 9.5V14l-3 6M12 14l3 6" /></svg>,
  security: <svg {...P}><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" /><path d="M9 12l2 2 4-4" /></svg>,
  gates: <svg {...P}><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></svg>,
  close: <svg {...P}><path d="M6 6l12 12M18 6L6 18" /></svg>,
  pick: <svg {...P}><path d="M4 4l7 16 2-7 7-2z" /></svg>,
};
