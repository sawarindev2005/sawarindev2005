// Andromeda theme: colours and star drawings shared by generate.mjs and cards.mjs
// The banner looks the same in both GitHub modes
export const banner = { from: "#0b0820", to: "#1f1450", line: "#3a2f6b", title: "#fff8ec", text: "#cbc1e6", accent: "#ffc680" };

// Cards stay quiet so the screenshots stand out. GitHub shows the set that matches the visitor's mode;
// the light files end in "-light".
export const cardThemes = [
  { suffix: "", card: "#15131f", cardEnd: "#110f19", line: "#2a2738", title: "#fff8ec", text: "#b9b4c9", accent: "#ffc680", chip: "#a7a0bd", frame: "#2a2738", shadow: 0.3 },
  { suffix: "-light", card: "#ffffff", cardEnd: "#f8f7fc", line: "#dcd8e8", title: "#1f1a2e", text: "#565068", accent: "#6b46b8", chip: "#6f6690", frame: "#ffffff", shadow: 0.07 },
];
const STAR_COLORS = ["#ffffff", "#ffe3b8", "#c9c4ff"];
const GALAXY_COLORS = ["#fff3d8", "#ffcf94", "#e79ac0", "#a685f5", "#6f8dff"]; // core to edge

// Seeded random numbers, so running the scripts again gives the same picture
const random = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// skip(x, y) keeps stars away from text
export function stars(width, height, count, { seed = 7, twinkle = false, skip = () => false } = {}) {
  const rnd = random(seed);
  let out = "";
  for (let i = 0; i < count; i++) {
    const x = rnd() * width, y = rnd() * height, big = rnd() < 0.1;
    const r = big ? 1.1 + rnd() * 0.7 : 0.35 + rnd() * 0.6, o = (0.35 + rnd() * 0.6).toFixed(2);
    const color = STAR_COLORS[Math.floor(rnd() * 3)], blink = twinkle && (big || rnd() < 0.15);
    const dur = (2.5 + rnd() * 3).toFixed(1), begin = (rnd() * 4).toFixed(1);
    if (skip(x, y)) continue;
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="${color}" opacity="${o}">` +
      (blink ? `<animate attributeName="opacity" values="${o};0.1;${o}" dur="${dur}s" begin="-${begin}s" repeatCount="indefinite"/>` : "") + "</circle>";
  }
  return out;
}

// Blend along GALAXY_COLORS, 0 = core, 1 = edge
const galaxyColor = (position) => {
  const p = Math.max(0, Math.min(0.999, position)) * (GALAXY_COLORS.length - 1), i = Math.floor(p), k = p - i;
  const part = (color, at) => parseInt(color.slice(at, at + 2), 16);
  return "#" + [1, 3, 5].map((at) => Math.round(part(GALAXY_COLORS[i], at) * (1 - k) + part(GALAXY_COLORS[i + 1], at) * k).toString(16).padStart(2, "0")).join("");
};

// Tilted two-armed spiral, drawn back to front: haze, glowing arms, dark dust lanes, stars, pink star clouds, core
export function galaxy(cx, cy, R, { squash = 0.5, rotate = -22, count = 1300, seed = 5 } = {}) {
  const rnd = random(seed), n = (value, digits = 1) => value.toFixed(digits);
  const at = (arm, u, spread = 0, shift = 0) => {
    const angle = Math.log(1 + u * 8) * 2.5 + arm * Math.PI + spread, r = R * (0.1 + 0.9 * u) * (1 + shift);
    return [n(Math.cos(angle) * r), n(Math.sin(angle) * r)];
  };
  const dot = ([x, y], r, fill, opacity) => `<circle cx="${x}" cy="${y}" r="${n(r, 2)}" fill="${fill}" opacity="${n(opacity, 2)}"/>`;
  let glow = "", arms = "", dust = "", clouds = "", dots = "";
  for (let arm = 0; arm < 2; arm++) {
    for (let i = 0; i < 46; i++) { const u = i / 46; glow += dot(at(arm, u, (rnd() - 0.5) * 0.25), R * (0.13 + 0.08 * u), galaxyColor(u), 0.17 * (1 - u * 0.75)); }
    for (let i = 0; i < 90; i++) { const u = i / 90; arms += dot(at(arm, u, (rnd() - 0.5) * 0.3), R * (0.03 + rnd() * 0.045), galaxyColor(u * 0.9), 0.34 * (1 - u * 0.7)); }
    const lane = [];
    for (let i = 3; i < 34; i++) { const u = i / 36; lane.push(at(arm, u, -(0.34 - 0.1 * u), -0.03).join(" ")); }
    dust += `<path d="M${lane.join("L")}" fill="none" stroke="#0b0618" stroke-width="${n(R * 0.055)}" stroke-linecap="round" stroke-linejoin="round" opacity="0.62"/>`;
    for (let i = 0; i < 13; i++) { const u = 0.25 + rnd() * 0.65; clouds += dot(at(arm, u, (rnd() - 0.5) * 0.18), R * (0.012 + rnd() * 0.018), rnd() < 0.6 ? "#ff9fc6" : "#bcd0ff", 0.85); }
  }
  for (let i = 0; i < count; i++) {
    const loose = rnd() < 0.22, u = Math.pow(rnd(), 0.85), spread = (rnd() + rnd() + rnd() + rnd() - 2) * (loose ? 1.7 : 0.42);
    dots += dot(at(i % 2, u, spread), 0.22 + Math.pow(rnd(), 4) * 1.15, rnd() < 0.25 ? "#fff" : galaxyColor(u + (rnd() - 0.5) * 0.25), (loose ? 0.45 : 0.9) * (1 - u * 0.4));
  }
  const blur = (id, amount) => `<filter id="${id}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${n(R * amount)}"/></filter>`;
  const [, warm, pink, violet, blue] = GALAXY_COLORS, place = `translate(${cx},${cy}) rotate(${rotate})`;
  return `<defs>
    ${blur("wide", 0.06)}${blur("soft", 0.018)}${blur("fine", 0.014)}
    <radialGradient id="haze"><stop offset="0" stop-color="${warm}" stop-opacity="0.38"/><stop offset="0.4" stop-color="${pink}" stop-opacity="0.2"/><stop offset="0.75" stop-color="${violet}" stop-opacity="0.09"/><stop offset="1" stop-color="${blue}" stop-opacity="0"/></radialGradient>
    <radialGradient id="core"><stop offset="0" stop-color="#fffef8"/><stop offset="0.18" stop-color="#fff0cc" stop-opacity="0.96"/><stop offset="0.45" stop-color="${warm}" stop-opacity="0.6"/><stop offset="1" stop-color="${warm}" stop-opacity="0"/></radialGradient>
  </defs>
  <g transform="${place} scale(1,${squash})"><circle r="${n(R * 1.2)}" fill="url(#haze)"/><g filter="url(#wide)">${glow}</g><g filter="url(#soft)">${arms}</g><g filter="url(#fine)">${dust}</g>${dots}<g filter="url(#fine)">${clouds}</g></g>
  <g transform="${place} scale(1,${n(squash + 0.22, 2)})"><circle r="${n(R * 0.25)}" fill="url(#core)"/></g>`;
}
