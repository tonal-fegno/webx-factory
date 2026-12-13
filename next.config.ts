import type { NextConfig } from "next";
import { execSync } from "node:child_process";

// WebX preview toolbar (toolbar/): on in `next dev`, on Vercel preview deploys and with WEBX_TOOLBAR=1
// (`npm run preview`). Everywhere else `@webx/toolbar` resolves to an empty stub, so production builds
// contain none of its code. The `toolbar` quality gate checks that.
const toolbarOn =
  process.env.WEBX_TOOLBAR != null
    ? process.env.WEBX_TOOLBAR === "1"
    : process.env.VERCEL_ENV === "preview" || process.env.NODE_ENV === "development";

function commit() {
  if (process.env.VERCEL_GIT_COMMIT_SHA) return process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 7);
  try {
    return execSync("git rev-parse --short HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return "";
  }
}

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  env: toolbarOn ? { NEXT_PUBLIC_WEBX_COMMIT: commit() } : {},
  turbopack: {
    resolveAlias: {
      "@webx/toolbar": toolbarOn ? "./toolbar/index.tsx" : "./toolbar/off.tsx",
    },
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
