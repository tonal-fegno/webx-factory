---
name: deploy
description: Host a WebX client site on Vercel - create the Vercel project, connect the GitHub repo, build a preview and give the link, then put it live after the client approves. Use when asked to deploy, host or publish the site, for a preview link, or for the Preview step of ship-site.
---

# Deploy to Vercel

Vercel builds from GitHub: every pushed branch gets a preview, and a merge to `main` goes live. This skill sets that up once per site, then gives the link.

Use `npx -y vercel@latest` (written `vercel` below). Pass `--project <name>` instead of running `vercel link`.

## 0. Check first
- **GitHub**: `git remote get-url origin` must be the client's own repo. If it is `webx-factory` itself, stop: the site needs its own repo (*Use this template*).
- **Gates**: `npm run gates` is green, or the person knows what is failing.
- **Vercel login**: `vercel whoami < /dev/null`. If it is logged out, ask the person to run `npx vercel@latest login` in their own terminal and wait. Never ask for a token or password.
- **Account**: `vercel teams list`. More than one → ask which one, then add `--scope <team>` to every command.
- **Plan**: Vercel's free Hobby plan is for personal, non-commercial use only. For a paid client site say so once, and let the person choose: their Pro team, or the client's own paid account.

✋ Say what you will create (project name = repo name, which Vercel account, which GitHub repo) and wait for a yes. Skip this if the project already exists.

## 1. Project (once per site)
```bash
vercel project inspect <name>        # exists already? check that it is this site's, then go on to step 2
vercel project create <name>
vercel git connect https://github.com/<owner>/<repo> --project <name>
```
- `vercel.json` sets the framework to Next.js, so there are no build settings to fill in.
- `git connect` fails → the person installs the Vercel GitHub App for that repo at https://github.com/apps/vercel and connects GitHub in their Vercel account settings. Then try again.
- Already connected to a different repo → stop and ask. Do not replace it.

**Environment variables**
- `NEXT_PUBLIC_SITE_URL`: only when the live domain is known.
  `vercel env add NEXT_PUBLIC_SITE_URL --value https://<domain> --environment production,preview --no-sensitive --yes --project <name>`
- `NEXT_PUBLIC_WEB3FORMS_KEY`: the person adds it in Vercel (Project → Settings → Environment Variables). Do not ask for the value. Until then the form opens the visitor's email app.
- A changed variable only counts from the next build.

**The first deployment is always live.** Vercel makes a new project's first deployment a production one, whatever the branch. Nobody has approved the site yet, so spend that first one on a placeholder, before any push:
```bash
d=$(mktemp -d) && echo '<!doctype html><meta name="robots" content="noindex"><title>Coming soon</title><h1>Coming soon</h1>' > "$d/index.html"
vercel deploy "$d" --project <name> --yes
```
Check with `vercel list <name> --json` that it is there and its `target` is `production`. Only then push the site.

## 2. Preview
Connect **before** the push: Vercel does not build commits that were pushed earlier, and a build sent up with `vercel deploy` does not know the repo's name, so its toolbar would report to the wrong project on the hub.

1. Commit and push the site's branch, never straight to `main`. Already pushed → `git commit --allow-empty -m "Build the first preview"` and push.
2. Open the PR with the gates table, if there is none.
3. Find the build and wait for it. Its `target` must be `preview`. If it is `production`, the site is already public: tell the person at once and ask whether to keep it or take it down.
   ```bash
   vercel list <name> --environment preview --json     # the newest one for this branch
   vercel inspect <url> --wait --timeout 10m
   vercel inspect <url> --logs                         # only if it failed: fix, push, repeat
   ```
4. Open the preview once yourself if you can, and check that the home page and one inner page load.

**The link for the client.** New projects ask visitors to a preview for a Vercel login, so the plain link does not open for a client. The person opens the preview on Vercel → **Share** → *Anyone with the link* and sends that link (a Hobby account gets one such link in total). Do not turn Deployment Protection off yourself: it makes every preview public, so it is the person's decision.

✋ Stop. Give the person the preview link and that one step. Feedback comes back through the preview toolbar (`/fix-feedback`) or PR comments; each push updates the preview.

## 3. Live
Only after the client approved **and** the person says to go live.

1. Run `/launch-checklist` up to its Vercel section (sample content, facts, gates on `main`).
2. The person merges the PR into `main`, or tells you to. Vercel then builds production.
3. `vercel list <name> --environment production --json`, then `vercel inspect <url> --wait --timeout 10m`.
4. The live address is the `*.vercel.app` domain in `vercel inspect <url>`. It opens without a login.
5. Client's domain: `vercel domains add <domain> <name>`, then give the person the DNS records Vercel prints. They set them where the domain was bought.
6. Domain works → set `NEXT_PUBLIC_SITE_URL` (step 1) if it was not set, rebuild with a push to `main`, and finish `/launch-checklist`.

Went wrong after going live: find the last good one with `vercel list <name> --environment production`, then `vercel rollback <url>`. Ask first.

## Report
Give the link first, then what is still open (DNS, form key, share link). Say only what you checked: a finished build is not the same as a page you opened.
