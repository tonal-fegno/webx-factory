import { Button } from "@/ui/Button";

export default function NotFound() {
  return (
    <section className="relative flex min-h-[80svh] items-center overflow-hidden pt-24">
      <span aria-hidden data-w="404" className="display absolute right-0 top-1/2 -translate-y-1/2 text-[40vw] leading-none text-fg/[0.04] before:content-[attr(data-w)]" />
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <p className="eyebrow mb-4">404</p>
        <h1 className="display text-6xl sm:text-8xl">Page not found</h1>
        <p className="mt-6 max-w-md text-lg text-muted">This page doesn&apos;t exist or has moved.</p>
        <div className="mt-10"><Button href="/">Back to home</Button></div>
      </div>
    </section>
  );
}
