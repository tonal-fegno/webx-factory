# WebX Hub

The small backend behind the preview toolbar. One hub serves every client site. Plain Node 22, no dependencies,
so it runs on anything: Oracle Cloud free-tier VM, AWS, a spare server. `npm run preview` runs the same code on
your own machine (same origin, no login: you are the team).

What it does:

- **Team login** with GitHub (popup). The hub checks the person's permission on the site's repo with its own token:
  write/maintain/admin → all panels + **Fix with AI**; read/triage → all panels, create bugs only.
- **Client view**: anyone with the preview link `?webx=<key>` can leave comments (name + note + screenshot). Nothing else.
  Visitors without the key see no toolbar (only a small "Team login" button when login is set up).
- **Bugs**: saved on the hub (`$WEBX_DATA_DIR/<owner>__<repo>/WX-n.json` + `.jpg`) and, with `ZOHO_*`, created in Zoho Sprints.
- **Fix with AI**: sends `repository_dispatch` (`webx-fix`) to the repo. `.github/workflows/webx-fix.yml` runs Claude Code
  with `/fix-feedback`, runs the gates and opens a PR (draft if gates fail). The toolbar shows queued → running → PR ready.
  Nothing is ever merged automatically.
- Secrets (GitHub, Zoho, Anthropic) never reach the browser. The browser holds only a 12-hour signed session token.

## One-time setup

1. **GitHub OAuth app** (org Settings → Developer settings → OAuth Apps → New). Homepage: the hub URL.
   Callback: `https://<hub>/__webx/auth/callback`. No scopes are requested. → `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`.
2. **GitHub token for the hub**: fine-grained personal access token (or a GitHub App later) on the client repos with
   Contents: read & write (to send the dispatch), Actions: read, Pull requests: read, Metadata: read. → `GITHUB_TOKEN`.
3. **In each client repo** (from the webx-factory template, so the workflow is already there):
   - Secret `ANTHROPIC_API_KEY`, or `CLAUDE_CODE_OAUTH_TOKEN` from `claude setup-token` (uses a Claude subscription).
   - Settings → Actions → General → Workflow permissions → tick "Allow GitHub Actions to create and approve pull requests".
4. **Put it on a VM** (Oracle Cloud free tier, AWS, anything with Ubuntu + SSH): one command from your machine.

   ```bash
   npm run hub:deploy -- <vm-ip> --key ~/.ssh/webx-hub.key      # first time; later just: npm run hub:deploy
   ```

   It builds the preview (site + toolbar), uploads it with the hub, installs Docker on the VM, opens ports 80/443
   (Oracle images block them in iptables) and starts **Caddy** (automatic HTTPS) + the hub with `hub/deploy/docker-compose.yml`.
   Site and hub share one origin: `https://<ip>.sslip.io/` and `/__webx/*` (or `--domain hub.example.com` with a DNS A record),
   so the site's CSP needs no change and the GitHub login popup works under `Cross-Origin-Opener-Policy`.
   Secrets come from `.env.local` and go straight to `~/webx/hub.env` (chmod 600) on the VM:
   `WEBX_HUB_GITHUB_CLIENT_ID` / `_SECRET` (step 1), `GITHUB_TOKEN` (step 2), `ZOHO_*`. `WEBX_HUB_SECRET` is created on the first run.
   The cloud firewall must allow TCP 80 and 443 (Oracle: the subnet's security list).

5. **Deploy on every merge (optional):** `.github/workflows/hub-deploy.yml` runs the same deploy from GitHub Actions
   after the quality gates pass on `main`. Add the repo variable `WEBX_HUB_HOST` (VM IP) and the secrets listed at the
   top of that file (SSH key, `WEBX_HUB_SECRET` copied from `.env.local`, OAuth app, `WEBX_HUB_GITHUB_TOKEN`, `ZOHO_*`).
   Without `WEBX_HUB_HOST` it skips. Actions → "Deploy preview + hub" → Run workflow deploys by hand.

5. **Client link**: printed at the end of the deploy (`https://<domain>/?webx=<key>`), or "Client link" in the toolbar.

Hosting the site somewhere else (Vercel, S3) and only the hub on the VM also works: build with
`WEBX_TOOLBAR=1 WEBX_HUB_URL=https://hub.example.com`, run the hub container with `WEBX_SITES` listing the preview origin,
and add the hub origin to that preview's CSP `connect-src`.

## Fixing locally instead

Every bug has **Copy for Claude**: it copies `/fix-feedback WX-n` plus the full report. Paste it into Claude Code in
VS Code or the terminal in the site's repo. Same skill, your machine, your review.
