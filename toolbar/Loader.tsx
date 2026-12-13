"use client";

import dynamic from "next/dynamic";

// The toolbar (and axe-core, web-vitals, modern-screenshot) load after the page, in their own chunks.
const Toolbar = dynamic(() => import("./Toolbar"), { ssr: false });

export function ToolbarLoader() {
  return <Toolbar />;
}
