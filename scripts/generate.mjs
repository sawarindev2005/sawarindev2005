import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import config from "../profile.config.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "assets");
fs.mkdirSync(out, { recursive: true });

const FONT = "-apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";
const PALETTE = {
  blue:   { bg: "#1b3556", fg: "#7db7ff", line: "#2c5282" },
  purple: { bg: "#33265e", fg: "#c0a5ff", line: "#4b3a8a" },
  teal:   { bg: "#123c3a", fg: "#6fe0cf", line: "#1d5a56" },
  green:  { bg: "#173d27", fg: "#6fe58d", line: "#25603d" },
  orange: { bg: "#52290f", fg: "#ffad66", line: "#7a3f18" },
  gray:   { bg: "#272d36", fg: "#c9d1d9", line: "#39414c" },
};
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

// ---------- banner ----------
// Typewriter: type -> hold -> erase -> pause -> loop (SMIL, works inside <img> on GitHub)
const TW = { x: 48, y: 146, size: 20, cw: 12.2, total: 11, start: 0.6, typeDur: 3.6, hold: 3.2, eraseDur: 1.4 };
const n = [...config.title].length;
const steps = [[0, 0]];
for (let i = 1; i <= n; i++) steps.push([TW.start + (TW.typeDur * i) / n, i]);
const eraseAt = TW.start + TW.typeDur + TW.hold;
for (let i = 1; i <= n; i++) steps.push([eraseAt + (TW.eraseDur * i) / n, n - i]);
const kt = steps.map(([t]) => (t / TW.total).toFixed(4)).join(";");
const wVals = steps.map(([, c]) => (c * TW.cw).toFixed(1)).join(";");
const xVals = steps.map(([, c]) => (TW.x + c * TW.cw).toFixed(1)).join(";");
const banner = `<svg xmlns="http://www.w3.org/2000/svg" width="830" height="210" viewBox="0 0 830 210" role="img" aria-label="${esc(config.name)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0d1117"/>
      <stop offset="0.55" stop-color="#16193a"/>
      <stop offset="1" stop-color="#2b1d52"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#7db7ff"/>
      <stop offset="1" stop-color="#c0a5ff"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.85" cy="0.1" r="0.7">
      <stop offset="0" stop-color="#7c5cff" stop-opacity="0.35"/>
      <stop offset="1" stop-color="#7c5cff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="830" height="210" rx="14" fill="url(#bg)"/>
  <rect width="830" height="210" rx="14" fill="url(#glow)"/>
  <g stroke="#ffffff" stroke-opacity="0.05" fill="none">
    <circle cx="720" cy="40" r="90"/><circle cx="720" cy="40" r="140"/><circle cx="720" cy="40" r="190"/>
  </g>
  <rect x="48" y="56" width="44" height="4" rx="2" fill="url(#accent)"/>
  <text x="48" y="112" font-family="${FONT}" font-size="46" font-weight="700" fill="#ffffff">${esc(config.name)}</text>
  <clipPath id="tw"><rect x="${TW.x}" y="${TW.y - 24}" width="0" height="34">
    <animate attributeName="width" calcMode="discrete" dur="${TW.total}s" repeatCount="indefinite" keyTimes="${kt}" values="${wVals}"/>
  </rect></clipPath>
  <text x="${TW.x}" y="${TW.y}" clip-path="url(#tw)" textLength="${(n * TW.cw).toFixed(1)}" lengthAdjust="spacing" font-family="'Consolas','Courier New',monospace" font-size="${TW.size}" font-weight="500" fill="url(#accent)">${esc(config.title)}</text>
  <rect y="${TW.y - 19}" width="2.5" height="26" rx="1" fill="#c0a5ff">
    <animate attributeName="x" calcMode="discrete" dur="${TW.total}s" repeatCount="indefinite" keyTimes="${kt}" values="${xVals}"/>
    <animate attributeName="opacity" calcMode="discrete" dur="1s" repeatCount="indefinite" values="1;0" keyTimes="0;0.5"/>
  </rect>
  <text x="48" y="176" font-family="${FONT}" font-size="14" fill="#9aa4b2">${esc(config.thaiName)}   |   ${esc(config.school)}</text>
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
    const p = PALETTE[c.cat.color] ?? PALETTE.gray;
    body += `<g transform="translate(${cx},${cy})">
  <rect width="${CARD_W}" height="${rowH}" rx="12" fill="#161b22" stroke="#30363d"/>
  <text x="${PAD}" y="33" font-family="${FONT}" font-size="14" fill="#8b949e">${esc(c.cat.title)}</text>`;
    for (const ch of c.chips) {
      body += `
  <g transform="translate(${PAD + ch.x},${52 + ch.y})">
    <rect width="${ch.w}" height="${CHIP_H}" rx="8" fill="${p.bg}" stroke="${p.line}"/>
    <text x="${ch.w / 2}" y="20" text-anchor="middle" font-family="${FONT}" font-size="${FS}" fill="${p.fg}">${esc(ch.label)}</text>
  </g>`;
    }
    body += `\n</g>\n`;
  });
  cy += rowH + GAP;
}
const H = cy - GAP;
fs.writeFileSync(path.join(out, "skills.svg"),
`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Tech stack">
${body}</svg>`);
// ---------- project cards (pinned-repo style, with depth) ----------
const LANG_COLORS = { JavaScript: "#f1e05a", Java: "#e8903a", TypeScript: "#4a9eff", Python: "#4b8bbe", C: "#9aa4b2" };
const PW = 407, PH = 112;
for (const p of config.projects ?? []) {
  const nameW = Math.round(p.name.length * 8.1);
  const pillX = 44 + nameW + 10;
  const dot = LANG_COLORS[p.language] ?? "#8b949e";
  const langW = Math.round(p.language.length * 6.8 + 38);
  const starX = 20 + langW + 12;
  const star = p.stars
    ? `<g transform="translate(${starX},69)"><path transform="scale(0.85)" fill="none" stroke="#e3b341" stroke-width="1.5" d="M8 1.5l1.9 4 4.3.5-3.2 3 .9 4.3L8 11.1 4.1 13.3l.9-4.3-3.2-3 4.3-.5z"/>
    <text x="18" y="11" font-family="${FONT}" font-size="12" fill="#c9d1d9">${p.stars}</text></g>`
    : "";
  fs.writeFileSync(path.join(out, `project-${p.name}.svg`),
`<svg xmlns="http://www.w3.org/2000/svg" width="${PW}" height="${PH}" viewBox="0 0 ${PW} ${PH}" role="img" aria-label="${esc(p.name)}">
  <defs>
    <linearGradient id="card" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1c2230"/><stop offset="1" stop-color="#0d1117"/></linearGradient>
    <linearGradient id="edge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0.28"/><stop offset="0.4" stop-color="#ffffff" stop-opacity="0.06"/><stop offset="1" stop-color="#ffffff" stop-opacity="0.02"/></linearGradient>
    <radialGradient id="glow" cx="1" cy="0" r="0.9"><stop offset="0" stop-color="${dot}" stop-opacity="0.30"/><stop offset="1" stop-color="${dot}" stop-opacity="0"/></radialGradient>
    <linearGradient id="bar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dot}"/><stop offset="1" stop-color="${dot}" stop-opacity="0.2"/></linearGradient>
    <filter id="sh" x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#000" flood-opacity="0.55"/></filter>
    <clipPath id="c"><rect x="4" y="3" width="${PW - 8}" height="${PH - 14}" rx="10"/></clipPath>
  </defs>
  <rect x="4" y="3" width="${PW - 8}" height="${PH - 14}" rx="10" fill="url(#card)" filter="url(#sh)"/>
  <g clip-path="url(#c)">
    <rect x="4" y="3" width="${PW - 8}" height="${PH - 14}" fill="url(#glow)"/>
    <rect x="4" y="3" width="4" height="${PH - 14}" fill="url(#bar)"/>
    <circle cx="${PW - 20}" cy="${PH - 5}" r="46" fill="none" stroke="#fff" stroke-opacity="0.04"/>
    <circle cx="${PW - 20}" cy="${PH - 5}" r="70" fill="none" stroke="#fff" stroke-opacity="0.03"/>
  </g>
  <rect x="4.5" y="3.5" width="${PW - 9}" height="${PH - 15}" rx="10" fill="none" stroke="url(#edge)"/>
  <rect x="20" y="16" width="22" height="22" rx="6" fill="#ffffff" fill-opacity="0.06" stroke="#ffffff" stroke-opacity="0.12"/>
  <path transform="translate(24,20) scale(0.88)" fill="none" stroke="#c9d1d9" stroke-width="1.4" d="M3 2.5A1.5 1.5 0 0 1 4.5 1h8v10.5H4.5a1 1 0 0 0 0 2H12.5M3 2.5v11"/>
  <text x="52" y="32" font-family="${FONT}" font-size="15" font-weight="600" fill="#58a6ff">${esc(p.name)}</text>
  <rect x="${pillX + 4}" y="18" width="46" height="19" rx="9.5" fill="#3fb950" fill-opacity="0.12" stroke="#3fb950" stroke-opacity="0.45"/>
  <text x="${pillX + 27}" y="31.5" text-anchor="middle" font-family="${FONT}" font-size="11" font-weight="500" fill="#56d364">Public</text>
  <g transform="translate(20,56)">
    <rect width="${langW}" height="24" rx="12" fill="${dot}" fill-opacity="0.12" stroke="${dot}" stroke-opacity="0.4"/>
    <circle cx="13" cy="12" r="5" fill="${dot}"/>
    <text x="24" y="16" font-family="${FONT}" font-size="12" font-weight="500" fill="#e6edf3">${esc(p.language)}</text>
  </g>
  ${star}
  <text x="${PW - 28}" y="${PH - 26}" text-anchor="end" font-family="${FONT}" font-size="16" fill="#8b949e">\u2197</text>
</svg>`);
}
console.log("Generated assets/banner.svg, assets/skills.svg and project cards");
