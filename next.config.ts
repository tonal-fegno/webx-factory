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

/** owner/name of this repo: the hub uses it to check team access and to start the fix workflow. */
function site() {
  if (process.env.WEBX_SITE) return process.env.WEBX_SITE;
  try {
    const url = execSync("git remote get-url origin", { stdio: ["ignore", "pipe", "ignore"] }).toString();
    return url.match(/github\.com[/:]([^/\s]+\/[^/\s]+?)(?:\.git)?\s*$/)?.[1] ?? "local/site";
  } catch {
    return "local/site";
  }
}

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  env: toolbarOn
    ? {
        NEXT_PUBLIC_WEBX_COMMIT: commit(),
        NEXT_PUBLIC_WEBX_SITE: site(),
        // Hosted hub (Oracle/AWS/…); empty = same origin (npm run preview). Add it to the preview's CSP connect-src.
        NEXT_PUBLIC_WEBX_HUB: (process.env.WEBX_HUB_URL ?? "").replace(/\/$/, ""),
      }
    : {},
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
