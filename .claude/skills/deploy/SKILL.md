---
name: deploy
description: Host a WebX client site on Vercel - create the Vercel project, connect the GitHub repo, give one review link with the WebX toolbar on it, then put the site live on its own address after the client approves. Use when asked to deploy, host or publish the site, for a preview or review link, or for the Preview step of ship-site.
---

# Deploy to Vercel

A site has two addresses, in two Vercel projects:

| | Vercel project | Builds from | WebX toolbar |
| --- | --- | --- | --- |
| **Review site**: team and client comment here | `<repo name>` | `main` | on (`WEBX_TOOLBAR=1`) |
| **Live site**: the public, on the client's domain | `<repo name>-live` | branch `live` | never |

So a comment, its fix and the result are all on one link: merge a fix into `main`, and the same link shows it a minute or two later.

Use `npx -y vercel@latest` (written `vercel` below). Pass `--project <name>` instead of running `vercel link`.

## 0. Check first
- **GitHub**: `git remote get-url origin` must be the client's own repo. If it is `webx-factory` itself, stop: the site needs its own repo (*Use this template*).
- **Gates**: `npm run gates` is green, or the person knows what is failing.
- **Vercel login**: `vercel whoami < /dev/null`. If it is logged out, ask the person to run `npx vercel@latest login` in their own terminal and wait. Never ask for a token or password.
- **Account**: `vercel teams list`. More than one → ask which one, then add `--scope <team>` to every command.
- **Plan**: Vercel's free Hobby plan is for personal, non-commercial use only. For a paid client site say so once, and let the person choose: their Pro team, or the client's own paid account.

✋ Say what you will do and wait for a yes. Skip this if the project already exists.
- Create the Vercel project (name = repo name, which account) and connect the GitHub repo.
- The review link is **public**: anyone who has the address can open it, without a login. Writing comments still needs a GitHub login or the Client link. If the site must stay private, use *Private review* below.
- Let GitHub Actions open pull requests in this repo (Fix with AI needs it). The same GitHub setting also lets Actions approve PRs; our workflow never does.

## 1. Review project (once per site)
```bash
vercel project inspect <name>        # exists already? check that it is this site's, then go on to step 2
vercel project create <name>
vercel env add WEBX_TOOLBAR --value 1 --environment production --no-sensitive --yes --project <name>
vercel git connect https://github.com/<owner>/<repo> --project <name>
gh api -X PUT repos/<owner>/<repo>/actions/permissions/workflow -f default_workflow_permissions=read -F can_approve_pull_request_reviews=true
```
- `WEBX_TOOLBAR` goes in **before** the first push: Vercel makes a new project's first deployment a production one, whatever the branch, and a variable only counts from the next build.
- `vercel.json` sets the framework to Next.js, so there are no build settings to fill in.
- `git connect` fails → the person installs the Vercel GitHub App for that repo at https://github.com/apps/vercel and connects GitHub in their Vercel account settings. Then try again.
- Already connected to a different repo → stop and ask. Do not replace it.
- `gh` is not installed or not allowed → the person ticks it: repo Settings → Actions → General → *Allow GitHub Actions to create and approve pull requests*.
- `NEXT_PUBLIC_WEB3FORMS_KEY`: the person adds it in Vercel (Project → Settings → Environment Variables). Do not ask for the value. Until then the form opens the visitor's email app.

## 2. Review link
Connect **before** the push: Vercel does not build commits that were pushed earlier, and a build sent up with `vercel deploy` does not know the repo's name, so its toolbar would report to the wrong project on the hub.

1. Commit and push the site's branch, never straight to `main`. Already pushed → `git commit --allow-empty -m "Build the review site"` and push.
2. Open the PR with the gates table, if there is none.
3. Find the build and wait for it:
   ```bash
   vercel list <name> --json                           # the newest one
   vercel inspect <url> --wait --timeout 10m           # also prints its addresses
   vercel inspect <url> --logs                         # only if it failed: fix, push, repeat
   ```
4. The review link is the shortest `*.vercel.app` address in `vercel inspect` of the **production** deployment. Read it there, never guess it: `<name>.vercel.app` can belong to somebody else.
5. Open it (home and one inner page) and check that the toolbar's **W** is there.
6. ✋ Ask the person to merge the PR, or to tell you to. From then on the review link follows `main`, and Fix with AI (which works on `main`) has the real site to fix.

✋ Then give the person the review link and these three steps, once per site. They need their own GitHub and Claude accounts, so never do them for the person or ask for the token:
1. **Repo access**: add this repo to the hub's GitHub App, at https://github.com/apps/webxhub/installations/new.
2. **Connect**: on the review link, press **Connect project** in the toolbar, then choose this repo and the Zoho project.
3. **Fix with AI**: run `npx -y @anthropic-ai/claude-code setup-token` in their own terminal and save the result as the secret `CLAUDE_CODE_OAUTH_TOKEN` (or an API key as `ANTHROPIC_API_KEY`) at `https://github.com/<owner>/<repo>/settings/secrets/actions/new`. It must not go in the chat.

After that **W → Client link** gives the link for the client. Every open PR also gets its own preview, which asks for a Vercel login.

**Private review.** Leave `WEBX_TOOLBAR` out and share a branch preview instead. Because the first deployment is public, spend it on a placeholder before any push:
```bash
d=$(mktemp -d) && echo '<!doctype html><meta name="robots" content="noindex"><title>Coming soon</title><h1>Coming soon</h1>' > "$d/index.html"
vercel deploy "$d" --project <name> --yes
```
Visitors need a Vercel login, or a link from **Share** → *Anyone with the link* on the preview (a Hobby account gets one such link in total). Do not turn Deployment Protection off yourself: it is the person's decision.

## 3. Live
Only after the client approved **and** the person says to go live. This part has not been run on a real site yet: check each result before the next step.

1. Run `/launch-checklist` up to its Vercel section (sample content, facts, gates on `main`).
2. Create the live project. **Never** set `WEBX_TOOLBAR` here.
   ```bash
   git push origin origin/main:refs/heads/live
   vercel project create <name>-live
   vercel env add NEXT_PUBLIC_SITE_URL --value https://<domain> --environment production --no-sensitive --yes --project <name>-live
   vercel git connect https://github.com/<owner>/<repo> --project <name>-live
   vercel project inspect <name>-live                                   # the project's id
   vercel api "/v9/projects/<project id>/branch" -X PATCH -f branch=live
   vercel api "/v9/projects/<project id>"                               # link.productionBranch must say "live"
   ```
3. Put the approved version on `live` through a PR from `main`. The first time, when both are the same, push an empty commit to `live` instead. Wait for the build as in step 2.
4. Check the live address: the pages load, and `curl -s <address> | grep -c webx` prints `0`.
5. Client's domain: `vercel domains add <domain> <name>-live`, then give the person the DNS records Vercel prints. They set them where the domain was bought.
6. Finish `/launch-checklist`. Later changes go to `main` first, get approved on the review link, then go to `live` with a PR.

Went wrong after going live: find the last good one with `vercel list <name>-live --environment production`, then `vercel rollback <url>`. Ask first.

## Report
Give the link first, then what is still open (the three steps, DNS, form key). Say only what you checked: a finished build is not the same as a page you opened.
