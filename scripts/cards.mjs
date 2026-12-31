// Draws the project cards as images with Chrome: node scripts/cards.mjs
// Set CHROME to the browser path if it is not in the default place.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import config from "../profile.config.mjs";
import { theme, stars } from "./theme.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CHROME = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const shot = (name) => "data:image/png;base64," + fs.readFileSync(path.join(root, "screenshots", name + ".png")).toString("base64");

// Stars stay near the right edge, away from the text
const sky = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="392" height="460">${stars(392, 460, 260, { skip: (x, y) => x < 366 && y > 20 })}</svg>`);
const css = `
* { box-sizing: border-box; margin: 0 }
body { width: 400px; padding: 4px 4px 10px; font-family: 'Segoe UI', system-ui, sans-serif; color: ${theme.title} }
.card { border-radius: 14px; overflow: hidden; position: relative; border: 1px solid ${theme.line};
  background: url("data:image/svg+xml,${sky}"), radial-gradient(ellipse at 100% 0, ${theme.glow}8c, transparent 62%), linear-gradient(135deg, ${theme.card}, ${theme.cardEnd});
  box-shadow: 0 4px 8px rgb(0 0 0 / .45) }
.shot { display: block; width: 100%; height: 226px; object-fit: cover; object-position: top; border-bottom: 1px solid ${theme.line} }
.body { padding: 16px 18px 18px }
h3 { font-size: 20px; line-height: 1.25 }
.kind { color: ${theme.accent}; font-size: 13px; margin-top: 2px }
.sum { font-size: 14px; line-height: 1.42; color: ${theme.text}; margin: 9px 0 11px; min-height: 40px }
li { list-style: none; font-size: 13.5px; line-height: 1.35; padding-left: 21px; position: relative; margin-top: 6px }
li::before { content: ""; position: absolute; left: 3px; top: 3px; width: 5px; height: 9px; border: solid ${theme.accent}; border-width: 0 2px 2px 0; transform: rotate(45deg) }
ul { padding: 0 }
.chips { display: flex; gap: 6px; margin-top: 15px }
.chips span { font-size: 12px; padding: 3px 10px; border-radius: 12px; background: ${theme.chip}21; border: 1px solid ${theme.chip}61; color: ${theme.title}; white-space: nowrap }
.tall { height: 372px }
.tall .body { padding: 26px 22px; height: 100%; display: flex; flex-direction: column }
.tall h3 { font-size: 32px } .tall .kind { font-size: 14px }
.tall .sum { font-size: 16px; margin: 14px 0 12px } .tall li { margin-top: 9px; font-size: 14px }
.tall .chips { margin-top: auto }
.phones { position: relative }
.phones img { position: absolute; border-radius: 16px; border: 3px solid ${theme.line}; box-shadow: 0 8px 20px rgb(0 0 0 / .6); width: 142px }
.phones img:nth-child(1) { left: 12px; top: 46px } .phones img:nth-child(2) { right: 12px; top: 46px }
.phones img:nth-child(3) { left: 50%; top: 18px; width: 156px; transform: translateX(-50%) }
.windows { position: relative }
.windows img { position: absolute; border-radius: 9px; border: 2px solid ${theme.line}; box-shadow: 0 8px 20px rgb(0 0 0 / .6) }
.windows img:nth-child(1) { width: 292px; right: 18px; bottom: 22px } .windows img:nth-child(2) { width: 322px; left: 18px; top: 24px }
.scene img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: 54% }`;

const text = (p) => `<div class="body"><h3>${esc(p.title)}</h3><p class="kind">${esc(p.kind)}</p><p class="sum">${esc(p.summary)}</p>
<ul>${p.points.map((t) => `<li>${esc(t)}</li>`).join("")}</ul><div class="chips">${p.stack.map((t) => `<span>${esc(t)}</span>`).join("")}</div></div>`;
const cards = [
  ...config.featured.flatMap((p) => [
    [p.slug, "tall", text(p)],
    [p.slug + "-screens", "tall " + p.layout, p.screens.map((n) => `<img src="${shot(n)}">`).join("")],
  ]),
  ...config.projects.map((p) => [p.slug, "", `<img class="shot" src="${shot(p.slug)}">${text(p)}`]),
];

const profile = fs.mkdtempSync(path.join(os.tmpdir(), "cards-"));
const chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
try {
  const port = await new Promise((resolve, reject) => {
    let log = "";
    chrome.on("error", reject);
    chrome.on("exit", () => reject(new Error("Chrome closed early: " + log)));
    chrome.stderr.on("data", (d) => { log += d; const m = log.match(/127\.0\.0\.1:(\d+)/); if (m) resolve(m[1]); });
  });
  const tab = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const waiting = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); waiting.get(d.id)?.(d.result ?? d); };
  const send = (method, params = {}) => new Promise((r) => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  await send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
  const { frameTree } = await send("Page.getFrameTree");
  for (const [name, cls, html] of cards) {
    await send("Emulation.setDeviceMetricsOverride", { width: 400, height: 600, deviceScaleFactor: 2, mobile: false });
    await send("Page.setDocumentContent", { frameId: frameTree.frame.id, html: `<!doctype html><style>${css}</style><body><div class="card ${cls}">${html}</div>` });
    const size = await send("Runtime.evaluate", { awaitPromise: true, returnByValue: true, expression: "Promise.all([...document.images].map(i => i.decode())).then(() => Math.ceil(document.body.getBoundingClientRect().height))" });
    const { data } = await send("Page.captureScreenshot", { format: "webp", quality: 88, captureBeyondViewport: true, clip: { x: 0, y: 0, width: 400, height: size.result.value, scale: 1 } });
    fs.writeFileSync(path.join(root, "assets", `card-${name}.webp`), Buffer.from(data, "base64"));
    console.log(`assets/card-${name}.webp 400x${size.result.value}`);
  }
  ws.close();
} finally {
  chrome.removeAllListeners("exit");
  await new Promise((r) => { chrome.once("exit", r); chrome.kill(); });
  try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
}
