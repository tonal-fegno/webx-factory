// Styles live inside the toolbar's shadow root, so the site's CSS can't reach them and they can't leak out.
// The toolbar is a dev tool with its own fixed palette; the site token rule (no hex in blocks) is for src/.
export const CSS = /* css */ `
:host { all: initial; }
* { box-sizing: border-box; }
.wx { --bg: #101217; --bg2: #191c23; --line: #2a2e38; --fg: #eceef3; --muted: #9ba1ae; --good: #2fd27a; --mid: #f5b63c; --bad: #ff5a6a;
  --acc: #7c6cff; --acc2: #3d8bff; font: 13px/1.45 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: var(--fg); }
button, input, textarea, select { font: inherit; color: inherit; }
button { cursor: pointer; }
:focus-visible { outline: 2px solid var(--acc2); outline-offset: 2px; }
.bar { position: fixed; z-index: 2147483646; display: flex; align-items: center; gap: 4px; padding: 4px;
  background: color-mix(in srgb, var(--bg) 92%, transparent); border: 1px solid var(--line); border-radius: 999px;
  box-shadow: 0 8px 30px rgb(0 0 0 / .35); backdrop-filter: blur(10px); }
.c-br { right: 14px; bottom: 14px; } .c-bl { left: 14px; bottom: 14px; } .c-tr { right: 14px; top: 14px; } .c-tl { left: 14px; top: 14px; }
.bar.dragging { cursor: grabbing; opacity: .9; }
.logo { position: relative; width: 30px; height: 30px; display: grid; place-items: center; border-radius: 999px; border: 0; background: linear-gradient(135deg, var(--acc2), var(--acc)); color: #fff; font-weight: 800; font-size: 14px; touch-action: none; }
.bar > .logo { cursor: grab; }
.dot { position: absolute; right: -1px; top: -1px; width: 10px; height: 10px; border-radius: 50%; border: 2px solid var(--bg); background: var(--muted); }
.dot.good { background: var(--good); } .dot.mid { background: var(--mid); } .dot.bad { background: var(--bad); }
.tab.cta { color: var(--fg); padding: 0 12px 0 10px; }
.tab.icon { padding: 0; width: 30px; justify-content: center; }
kbd { font: 11px ui-monospace, monospace; padding: 1px 5px; border-radius: 4px; border: 1px solid var(--line); color: var(--muted); }
.tab { position: relative; display: inline-flex; align-items: center; gap: 6px; min-height: 30px; padding: 0 10px; border: 0; border-radius: 999px; background: transparent; color: var(--muted); white-space: nowrap; }
.tab:hover { background: var(--bg2); color: var(--fg); }
.tab[aria-selected="true"] { background: var(--bg2); color: var(--fg); }
.tab svg { width: 16px; height: 16px; flex: none; }
.tab .lbl { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.badge { min-width: 18px; height: 18px; padding: 0 5px; border-radius: 9px; font-size: 11px; font-weight: 700; display: inline-grid; place-items: center; background: var(--line); color: var(--fg); }
.badge.bad { background: var(--bad); color: #1a0306; } .badge.mid { background: var(--mid); color: #1d1300; } .badge.good { background: var(--good); color: #021a0c; }
.sep { width: 1px; height: 18px; background: var(--line); margin: 0 4px; }
.panel { position: fixed; z-index: 2147483646; width: min(560px, calc(100vw - 16px)); max-height: min(70vh, 640px);
  display: flex; flex-direction: column; background: var(--bg); border: 1px solid var(--line); border-radius: 14px; box-shadow: 0 18px 60px rgb(0 0 0 / .45); overflow: hidden; }
.ph { display: flex; align-items: center; gap: 8px; padding: 10px 12px 10px 14px; border-bottom: 1px solid var(--line); }
.p-br { right: 14px; bottom: 60px; } .p-bl { left: 14px; bottom: 60px; } .p-tr { right: 14px; top: 60px; } .p-tl { left: 14px; top: 60px; }
.ph.tools { padding: 6px 8px 6px 6px; }
.strip { display: flex; gap: 2px; flex: 1; overflow-x: auto; scrollbar-width: none; }
.strip .tab { font-size: 12.5px; padding: 0 8px; gap: 5px; }
.strip .tab:not([aria-selected="true"]) > span:not(.badge) { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.pf { display: flex; align-items: center; gap: 4px; padding: 6px 8px; border-top: 1px solid var(--line); font-size: 12.5px; }
.toast { position: fixed; z-index: 2147483646; margin: 0; padding: 8px 14px; border-radius: 999px; background: var(--bg); border: 1px solid var(--line); box-shadow: 0 8px 30px rgb(0 0 0 / .35); }
.ph h2 { margin: 0; font-size: 13px; font-weight: 650; flex: 1; }
.pb { overflow: auto; padding: 12px 14px 14px; overscroll-behavior: contain; }
.btn { min-height: 28px; padding: 0 10px; border-radius: 8px; border: 1px solid var(--line); background: var(--bg2); }
.btn:hover { border-color: var(--muted); }
.btn.primary { background: linear-gradient(135deg, var(--acc2), var(--acc)); border: 0; color: #fff; font-weight: 600; }
.btn.small { min-height: 24px; padding: 0 8px; font-size: 12px; }
.btn:disabled { opacity: .5; cursor: default; }
.muted { color: var(--muted); } .good { color: var(--good); } .mid { color: var(--mid); } .bad { color: var(--bad); }
.row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.grow { flex: 1; }
.list { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
.item { padding: 8px 10px; border: 1px solid var(--line); border-radius: 10px; background: var(--bg2); }
.item .msg { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; white-space: pre-wrap; word-break: break-word; }
.item .meta { font-size: 11px; color: var(--muted); margin-top: 4px; display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.pill { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .04em; padding: 1px 6px; border-radius: 5px; background: var(--line); }
.pill.error, .pill.critical, .pill.serious, .pill.fail { background: var(--bad); color: #1a0306; }
.pill.warn, .pill.moderate, .pill.network, .pill.resource, .pill.csp { background: var(--mid); color: #1d1300; }
.pill.pass { background: var(--good); color: #021a0c; }
.vitals { display: grid; grid-template-columns: repeat(auto-fit, minmax(96px, 1fr)); gap: 8px; margin-bottom: 12px; }
.vital { padding: 10px; border-radius: 10px; border: 1px solid var(--line); background: var(--bg2); }
.vital b { display: block; font-size: 18px; font-variant-numeric: tabular-nums; }
.vital span { font-size: 11px; color: var(--muted); }
h3 { margin: 14px 0 6px; font-size: 11px; text-transform: uppercase; letter-spacing: .06em; color: var(--muted); font-weight: 650; }
h3:first-child { margin-top: 0; }
table { width: 100%; border-collapse: collapse; font-size: 12px; }
td, th { text-align: left; padding: 5px 6px; border-bottom: 1px solid var(--line); vertical-align: top; }
th { color: var(--muted); font-weight: 600; }
td.num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
td.url { font-family: ui-monospace, monospace; word-break: break-all; }
label { display: grid; gap: 4px; font-size: 12px; color: var(--muted); }
input, textarea, select { width: 100%; padding: 7px 9px; border-radius: 8px; border: 1px solid var(--line); background: var(--bg2); color: var(--fg); }
textarea { min-height: 84px; resize: vertical; }
.form { display: grid; gap: 10px; }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.target { font-family: ui-monospace, monospace; font-size: 11.5px; padding: 8px; border-radius: 8px; background: var(--bg2); border: 1px dashed var(--line); word-break: break-all; }
.note { padding: 8px 10px; border-radius: 8px; background: color-mix(in srgb, var(--acc) 14%, transparent); font-size: 12px; }
.shot { width: 100%; border-radius: 8px; border: 1px solid var(--line); }
.hl { position: fixed; z-index: 2147483645; pointer-events: none; border: 2px solid #ff3d71; background: rgb(255 61 113 / .12); border-radius: 4px; transition: all .08s; }
.hl span { position: absolute; left: -2px; bottom: 100%; margin-bottom: 4px; padding: 2px 6px; border-radius: 4px; background: #ff3d71; color: #fff; font: 11px/1.4 ui-monospace, monospace; white-space: nowrap; max-width: 60vw; overflow: hidden; text-overflow: ellipsis; }
.pickhint { position: fixed; z-index: 2147483646; top: 14px; left: 50%; translate: -50% 0; padding: 8px 14px; border-radius: 999px; background: var(--bg); border: 1px solid var(--line); box-shadow: 0 8px 30px rgb(0 0 0 / .35); }
.serp { padding: 10px 12px; margin-bottom: 12px; border-radius: 10px; background: #fff; color: #202124; font-family: Arial, sans-serif; }
.serp .muted { color: #4d5156; }
.serp-t { color: #1a0dab; font-size: 18px; line-height: 1.3; margin: 2px 0; }
.serp-d { color: #4d5156; font-size: 13px; line-height: 1.45; }
.outline { display: block; width: 100%; text-align: left; border: 0; background: transparent; padding: 3px 6px; border-radius: 6px; min-height: 24px; }
.outline:hover { background: var(--bg2); }
.imgrow { display: flex; gap: 10px; align-items: flex-start; }
.imgrow img { width: 44px; height: 44px; object-fit: cover; border-radius: 6px; background: var(--line); flex: none; }
.pill.info { background: var(--line); }
.http { margin: 8px 0 0; padding: 8px; max-height: 260px; overflow: auto; border-radius: 8px; background: var(--bg); border: 1px solid var(--line); font: 11.5px/1.45 ui-monospace, SFMono-Regular, Menlo, monospace; white-space: pre-wrap; word-break: break-all; }
.empty { padding: 18px 4px; text-align: center; color: var(--muted); }
a { color: var(--acc2); }
@media (max-width: 640px) {
  .panel { left: 8px; right: 8px; width: auto; }
  .tab { padding: 0 8px; }
  table.checks, table.checks tbody, table.checks tr, table.checks td { display: block; width: auto !important; }
  table.checks tr { display: grid; grid-template-columns: auto 1fr auto; gap: 2px 8px; padding: 6px 0; border-bottom: 1px solid var(--line); }
  table.checks td { padding: 0; border: 0; text-align: left !important; }
  table.checks td:nth-child(3) { grid-column: 1 / -1; }
  table.checks td:nth-child(4) { grid-row: 1; grid-column: 3; }
}
@media (prefers-reduced-motion: reduce) { .hl { transition: none; } }
`;
