#!/usr/bin/env node
// `npm run preview`: build the site WITH the WebX preview toolbar and serve out/ with the headers of a Vercel preview.
// The toolbar, login and bugs come from the team's WebX Hub (repo webx-toolbar), as on any other preview.
//
//   npm run preview                     build + serve on :4173
//   npm run preview -- --no-build       serve the existing out/
import { serve, PORT, npx } from "../qa/lib.mjs";

if (!process.argv.includes("--no-build")) {
  console.log("› next build (with the WebX toolbar)");
  const b = npx(["next", "build"], { stdio: "inherit", env: { ...process.env, WEBX_TOOLBAR: "1" } });
  if (b.status !== 0) {
    console.error("Build failed");
    process.exit(1);
  }
}
await serve(PORT, { preview: true, host: "localhost" });
console.log(`\nWebX preview at http://localhost:${PORT}  (toolbar on). First time: "Connect project" in the toolbar.`);
