import type { NextConfig } from "next";
import { execSync } from "node:child_process";

/**
 * This site's name on the WebX Hub, for <WebxToolbar /> in the root layout: the repo's name. Every repo made from this
 * template gets its own, so its bugs never land in another site's Zoho project. WEBX_PROJECT overrides it.
 */
function webxProject() {
  let name = process.env.WEBX_PROJECT || process.env.VERCEL_GIT_REPO_SLUG;
  if (!name) {
    try {
      const url = execSync("git remote get-url origin", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
      name = url.match(/([^/:]+?)(?:\.git)?$/)?.[1];
    } catch {}
  }
  // The hub accepts lowercase letters, digits and dashes, 40 characters at most.
  return (name ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40).replace(/^-+|-+$/g, "") || "webx-site";
}

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  env: { WEBX_PROJECT: webxProject() },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
