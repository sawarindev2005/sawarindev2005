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
  <text x="48" y="146" font-family="${FONT}" font-size="21" font-weight="500" fill="url(#accent)">${esc(config.title)}</text>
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
console.log("Generated assets/banner.svg and assets/skills.svg");
