import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import config from "../profile.config.mjs";
import { theme, stars, galaxy } from "./theme.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "assets");
fs.mkdirSync(out, { recursive: true });

const FONT = "-apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

// ---------- banner ----------
// Typewriter: type -> hold -> erase -> pause -> loop (SMIL, works inside <img> on GitHub)
const TW = { x: 48, y: 96, size: 19, cw: 10.5, total: 11, start: 0.6, typeDur: 3.6, hold: 3.2, eraseDur: 1.4 };
const n = [...config.title].length;
const steps = [[0, 0]];
for (let i = 1; i <= n; i++) steps.push([TW.start + (TW.typeDur * i) / n, i]);
const eraseAt = TW.start + TW.typeDur + TW.hold;
for (let i = 1; i <= n; i++) steps.push([eraseAt + (TW.eraseDur * i) / n, n - i]);
const kt = steps.map(([t]) => (t / TW.total).toFixed(4)).join(";");
const wVals = steps.map(([, c]) => (c * TW.cw).toFixed(1)).join(";");
const xVals = steps.map(([, c]) => (TW.x + c * TW.cw).toFixed(1)).join(";");
const banner = `<svg xmlns="http://www.w3.org/2000/svg" width="830" height="146" viewBox="0 0 830 146" role="img" aria-label="${esc(config.name)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${theme.banner}"/><stop offset="1" stop-color="${theme.bannerEnd}"/></linearGradient>
    <clipPath id="frame"><rect width="830" height="146" rx="14"/></clipPath>
  </defs>
  <g clip-path="url(#frame)">
  <rect width="830" height="146" fill="url(#bg)"/>
  ${stars(830, 146, 150, { twinkle: true, skip: (x, y) => x < 630 && y > 14 && y < 134 })}
  ${galaxy(712, 72, 118)}
  </g>
  <rect x="0.5" y="0.5" width="829" height="145" rx="13.5" fill="none" stroke="${theme.line}"/>
  <rect x="48" y="22" width="44" height="4" rx="2" fill="${theme.accent}"/>
  <text x="48" y="66" font-family="${FONT}" font-size="38" font-weight="700" fill="${theme.title}">${esc(config.name)}</text>
  <clipPath id="tw"><rect x="${TW.x}" y="${TW.y - 24}" width="0" height="34">
    <animate attributeName="width" calcMode="discrete" dur="${TW.total}s" repeatCount="indefinite" keyTimes="${kt}" values="${wVals}"/>
  </rect></clipPath>
  <text x="${TW.x}" y="${TW.y}" clip-path="url(#tw)" textLength="${(n * TW.cw).toFixed(1)}" lengthAdjust="spacing" font-family="'Consolas','Courier New',monospace" font-size="${TW.size}" font-weight="500" fill="${theme.accent}">${esc(config.title)}</text>
  <rect y="${TW.y - 19}" width="2.5" height="26" rx="1" fill="${theme.accent}">
    <animate attributeName="x" calcMode="discrete" dur="${TW.total}s" repeatCount="indefinite" keyTimes="${kt}" values="${xVals}"/>
    <animate attributeName="opacity" calcMode="discrete" dur="1s" repeatCount="indefinite" values="1;0" keyTimes="0;0.5"/>
  </rect>
  <text x="48" y="124" font-family="${FONT}" font-size="14" fill="${theme.text}">${esc(config.thaiName)}   |   ${esc(config.school)}</text>
</svg>`;
fs.writeFileSync(path.join(out, "banner.svg"), banner);

// ---------- skills ----------
const W = 830, GAP = 16, CARD_W = (W - GAP) / 2, PAD = 20;
const CHIP_H = 30, CHIP_GAP = 10, FS = 14, CHAR_W = 7.4, CHIP_PAD = 28;

function layoutCard(cat) {
  const inner = CARD_W - PAD * 2;
  let x = 0, y = 0;
  const chips = [];
  for (const label of cat.items) {
    const w = Math.round(label.length * CHAR_W + CHIP_PAD);
    if (x + w > inner && x > 0) { x = 0; y += CHIP_H + CHIP_GAP; }
    chips.push({ label, x, y, w });
    x += w + CHIP_GAP;
  }
  const height = 52 + y + CHIP_H + PAD;
  return { cat, chips, height };
}
const cards = config.categories.map(layoutCard);

let body = "", cy = 0;
for (let i = 0; i < cards.length; i += 2) {
  const row = cards.slice(i, i + 2);
  const rowH = Math.max(...row.map((c) => c.height));
  row.forEach((c, j) => {
    const cx = j * (CARD_W + GAP);
    body += `<g transform="translate(${cx},${cy})">
  <rect width="${CARD_W}" height="${rowH}" rx="12" fill="url(#card)" stroke="${theme.line}"/>
  <rect width="${CARD_W}" height="${rowH}" rx="12" fill="url(#glow)"/>
  <text x="${PAD}" y="33" font-family="${FONT}" font-size="14" fill="${theme.accent}">${esc(c.cat.title)}</text>`;
    for (const ch of c.chips) {
      body += `
  <g transform="translate(${PAD + ch.x},${52 + ch.y})">
    <rect width="${ch.w}" height="${CHIP_H}" rx="8" fill="${theme.chip}" fill-opacity="0.13" stroke="${theme.chip}" stroke-opacity="0.38"/>
    <text x="${ch.w / 2}" y="20" text-anchor="middle" font-family="${FONT}" font-size="${FS}" fill="${theme.title}">${esc(ch.label)}</text>
  </g>`;
    }
    body += `\n</g>\n`;
  });
  cy += rowH + GAP;
}
const H = cy - GAP;
fs.writeFileSync(path.join(out, "skills.svg"),
`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Tech stack">
<defs>
  <linearGradient id="card" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${theme.card}"/><stop offset="1" stop-color="${theme.cardEnd}"/></linearGradient>
  <radialGradient id="glow" cx="1" cy="0" r="0.8"><stop offset="0" stop-color="${theme.glow}" stop-opacity="0.55"/><stop offset="1" stop-color="${theme.glow}" stop-opacity="0"/></radialGradient>
</defs>
${body}</svg>`);
console.log("Generated assets/banner.svg and assets/skills.svg");
