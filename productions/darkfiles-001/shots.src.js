/* DARK FILES - Case File 00_1: The Unabomber.
   Graphic-novel noir in NFP Film: the Director's shots (camera, parallax layers, cuts on words), the director's own
   character art (Google Flow turnaround sheets, cut out, embedded below as CAST), Graphics / Map Motion clips from the
   Timeline. Every time hangs on a word or a sentence, so the cuts follow the narration (estimated or real).
   The criminal is a SYMBOLIC character, not a likeness of the real person. */
const CAST = /*CAST*/;
const W = (s, i) => [s, "w", i];
const PAL = { ink: "#050608", navy: "#0d1522", steel: "#1b2636", amber: "#e3a54e", red: "#c0262d", paper: "#d8ccb0", cold: "#9fb6d4" };
const FONT = "Inter, sans-serif", HAND = "Caveat, cursive";
let UID = 0; const uid = (p) => `${p}${++UID}`;

/* ---------- look: noir subtitles (project CSS on top of the base page; the engine is unchanged) ---------- */
(() => { const st = document.createElement("style");
  st.textContent = `.sentence{font-family:${FONT};font-weight:700;letter-spacing:.01em;font-size:50px}
  #band{background:linear-gradient(to top,rgba(0,0,0,.92),rgba(0,0,0,0))}
  #subs .w{filter:hue-rotate(-52deg) saturate(1.9) brightness(.92)}`;
  document.head.appendChild(st); })();

/* ---------- drawing helpers (plain SVG strings) ---------- */
const rect = (x, y, w, h, f, o) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${o ? ` opacity="${o}"` : ""}/>`;
const BG = (c) => rect(-300, -300, 2520, 1680, c);
const grad = (id, stops, x2) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2 ? 1 : 0}" y2="${x2 ? 0 : 1}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a === undefined ? 1 : a}"/>`).join("")}</linearGradient>`;
const rgrad = (id, c, a, r) => `<radialGradient id="${id}" r="${r || 0.5}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
function glow(x, y, rx, ry, c, a) { const id = uid("gl"); return `<defs>${rgrad(id, c, a)}</defs><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`; }
function vign(a) { const id = uid("vg"); return `<defs><radialGradient id="${id}" r=".75"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${a || .85}"/></radialGradient></defs>${rect(-200, -200, 2320, 1480, `url(#${id})`)}`; }
function cone(x, y, w, h, c, a) { const id = uid("cn"); return `<defs>${grad(id, [[0, c, a], [1, c, 0]])}</defs><path d="M${x - 40} ${y}L${x + 40} ${y}L${x + w / 2} ${y + h}L${x - w / 2} ${y + h}Z" fill="url(#${id})"/>`; }
const img = (k, x, y, h, o) => { const c = CAST[k]; const w = h * c.w / c.h; o = o || {};
  return `<image href="${c.src}" x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}"${o.flip ? ` transform="translate(${2 * x} 0) scale(-1 1)"` : ""}${o.filter ? ` filter="url(#${o.filter})"` : ""}${o.op ? ` opacity="${o.op}"` : ""}/>`; };
const tint = (id, r, g, b, k) => `<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${r * k} 0 0 0 0  0 ${g * k} 0 0 0  0 0 ${b * k} 0 0  0 0 0 1 0"/></filter>`;
const silh = (id) => `<filter id="${id}"><feColorMatrix type="matrix" values="0 0 0 0 0.02 0 0 0 0 0.02 0 0 0 0 0.03 0 0 0 1 0"/></filter>`;
function text(t, x, y, size, fill, o) { o = o || {};
  return `<text x="${x}" y="${y}" font-family="${o.font || FONT}" font-weight="${o.w || 800}" font-size="${size}" fill="${fill}" text-anchor="${o.anchor || "middle"}" letter-spacing="${o.ls || 0}"${o.op ? ` opacity="${o.op}"` : ""}>${t}</text>`; }
/* a part that scales / moves around its own centre (data-p transforms act around 0 0) */
const part = (name, cx, cy, inner) => `<g transform="translate(${cx} ${cy})"><g data-p="${name}"><g transform="translate(${-cx} ${-cy})">${inner}</g></g></g>`;
function rain(n, seed, op) { let s = seed || 1; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280); let m = "";
  for (let i = 0; i < n; i++) { const x = r() * 2200 - 140, y = r() * 1300 - 200, l = 40 + r() * 70; m += `<path d="M${x} ${y}l${-l * .18} ${l}" stroke="#a9bdd6" stroke-width="${1 + r() * 1.6}" opacity="${(op || .35) * (.4 + r() * .6)}"/>`; }
  return m; }
function snow(n, seed) { let s = seed || 3; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280); let m = "";
  for (let i = 0; i < n; i++) m += `<circle cx="${r() * 2100 - 90}" cy="${r() * 1260 - 90}" r="${1.5 + r() * 3.5}" fill="#dfe8f5" opacity="${.25 + r() * .55}"/>`; return m; }
/* typewriter: each character is a tspan revealed at its own time */
function typed(S, name, str, x, y, size, fill, t0, cps, o) { o = o || {};
  const chars = [...str]; S.layer(`<text data-p="${name}" x="${x}" y="${y}" font-family="${o.font || FONT}" font-weight="${o.w || 700}" font-size="${size}" fill="${fill}" text-anchor="${o.anchor || "middle"}" letter-spacing="${o.ls || 6}">${chars.map((c, i) => `<tspan id="${name}-${i}" style="visibility:hidden">${c === " " ? "&#160;" : c.replace("&", "&amp;").replace("<", "&lt;")}</tspan>`).join("")}</text>`, o.depth === undefined ? 1 : o.depth);
  chars.forEach((c, i) => S.D.tl.set(document.getElementById(`${name}-${i}`), { visibility: "visible" }, t0 + i / cps));
  return t0 + chars.length / cps; }
function stamp(S, name, word, x, y, t, rot, size) {
  S.layer(part(name, x, y, `<g transform="rotate(${rot || -8} ${x} ${y})"><rect x="${x - size * word.length * .36}" y="${y - size * .78}" width="${size * word.length * .72}" height="${size * 1.12}" fill="none" stroke="${PAL.red}" stroke-width="${size * .09}" rx="6"/>${text(word, x, y + size * .12, size, PAL.red, { ls: size * .12, w: 800 })}</g>`), 1.05);
  const e = S.q(name); e.style.visibility = "hidden"; S.D.tl.set(e, { visibility: "visible" }, t);
  S.D.key(e, "--s", t, 1.9, 0); S.D.key(e, "--s", t, 1, 0.16, "power4.in"); S.D.key(e, "opacity", t, 0, 0); S.D.key(e, "opacity", t, 0.92, 0.1, "none"); }
function flash(S, t, c, dur) { const n = uid("fl"); S.layer(`<g data-p="${n}" style="opacity:0">${rect(-300, -300, 2520, 1680, c || "#fff")}</g>`, 0);
  S.D.key(S.q(n), "opacity", t, 0.95, 0.03, "none"); S.D.key(S.q(n), "opacity", t + 0.03, 0, dur || 0.35, "power2.out"); }
function popIn(S, name, t, from) { const e = S.q(name); e.style.opacity = "0"; S.D.key(e, "opacity", t, 0, 0); S.D.key(e, "--s", t, from || 1.12, 0);
  S.D.key(e, "opacity", t, 1, 0.25, "power2.out"); S.D.key(e, "--s", t, 1, 0.6, "power3.out"); }
function drift(S, name, t0, t1, dx, dy, ds) { const e = S.q(name); S.D.key(e, "--x", t0, 0, 0); S.D.key(e, "--y", t0, 0, 0); S.D.key(e, "--s", t0, 1, 0);
  S.D.key(e, "--x", t0, dx, t1 - t0, "sine.inOut"); S.D.key(e, "--y", t0, dy || 0, t1 - t0, "sine.inOut"); if (ds) S.D.key(e, "--s", t0, ds, t1 - t0, "sine.inOut"); }
function flicker(S, name, t0, t1, seed) { let s = seed || 5; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280); const e = S.q(name);
  for (let t = t0; t < t1 - 0.2; t += 0.18 + r() * 0.5) S.D.key(e, "opacity", t, 0.72 + r() * 0.28, 0.08, "none"); }
function sway(S, name, t0, t1, amp) { const e = S.q(name); let k = 0; for (let t = t0; t < t1 - 0.6; t += 1.4) S.D.key(e, "--r", t, (k++ % 2 ? -1 : 1) * (amp || 0.6), 1.4, "sine.inOut"); }

/* a big documentary counter: the number counts up (ease-out, like NFP's Graphics counter) then holds; label below */
function bigCounter(S, name, value, x, y, t0, dur, label, color, fmt) { fmt = fmt || ((v) => String(v)); const n = Math.max(2, Math.min(value, 30));
  const vals = [...Array(n + 1)].map((_, i) => Math.round(value * (1 - (1 - i / n) ** 2)));
  S.layer(vals.map((v, i) => `<text id="${name}-${i}" x="${x}" y="${y}" font-family="${FONT}" font-weight="800" font-size="260" fill="${color}" text-anchor="middle" style="visibility:hidden">${fmt(v)}</text>`).join("")
    + text(label, x, y + 90, 44, "#cfc8bb", { ls: 18, w: 700 }), 1);
  vals.forEach((_, i) => { const e = document.getElementById(`${name}-${i}`); S.D.tl.set(e, { visibility: "visible" }, t0 + dur * i / n);
    if (i < n) S.D.tl.set(e, { visibility: "hidden" }, t0 + dur * (i + 1) / n); }); }

/* ---------- the criminal as a cutout puppet (his Flow parts sheet: head, torso, arms, legs) ----------
   joints: neck, shoulders, elbows, hips, knees; every joint is a Director part (data-p) that turns around its pivot */
const JT = {"thigh_l": {"t": 68.0, "lt": 79.5, "jx": -28.5, "jy": 204, "uy": -14, "ly": -12, "base": -7.95}, "thigh_r": {"t": 41.5, "lt": 42.5, "jx": 29.0, "jy": 204, "uy": -14, "ly": -12, "base": 8.09}, "uarm_l": {"t": 33.0, "lt": 34.0, "jx": 0.5, "jy": 130, "uy": -16, "ly": -14, "base": 0}, "uarm_r": {"t": 34.0, "lt": 39.0, "jx": 0.0, "jy": 130, "uy": -16, "ly": -14, "base": 0}};
function rigSVG(N, x, y, s, only, extra) { const im = (k, ix, iy) => { const c = CAST["rig_" + k]; return `<image href="${c.src}" x="${ix}" y="${iy}" width="${c.w}" height="${c.h}"/>`; };
  const limb = (id, tx, ty, up, lo, inHand) => { const j = JT[up];
    return `<g transform="translate(${tx} ${ty})"><g transform="rotate(${j.base})"><g data-p="${N}-${id}"><g transform="translate(${j.jx} ${j.jy})"><g transform="rotate(${-j.base})"><g data-p="${N}-${id}2">${inHand || ""}${im(lo, -j.lt, j.ly)}</g></g></g>${im(up, -j.t, j.uy)}</g></g></g>`; };
  const hd = CAST.rig_head;
  const body = `${limb("legR", 66, 292, "thigh_l", "shin_l")}${limb("legL", 177, 292, "thigh_r", "shin_r")}
    <g transform="translate(121 372)"><g data-p="${N}-body"><g transform="translate(-121 -372)">${im("torso", 0, 0)}</g></g></g>`;
  const head = `<g transform="translate(121 40)"><g data-p="${N}-head">${im("head", -hd.w / 2, -hd.h + 18)}</g></g>`;
  /* a small screwdriver held in the working fist (rotates with the forearm) */
  const tool = `<path d="M2 196L2 246" stroke="#aab3bd" stroke-width="5" stroke-linecap="round"/><path d="M2 246l0 6" stroke="#dfe5ea" stroke-width="3"/>`;
  const arms = `${extra || ""}${limb("armR", 30, 88, "uarm_l", "farm_l")}${limb("armL", 214, 88, "uarm_r", "farm_r", tool)}`;
  const inner = only === "body" ? body + head : only === "arms" ? arms : body + arms + head;
  return `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`; }
/* breathing for the whole shot */
function rigBreath(S, N, t0, t1) { const e = S.q(N + "-body"); for (let t = t0; t < t1 - 1.6; t += 1.6) { S.D.key(e, "--sy", t, 1.012, 0.8, "sine.inOut"); S.D.key(e, "--sy", t + 0.8, 1, 0.8, "sine.inOut"); } }
/* two-joint arm: joint angles (deg, clockwise, 0 = hanging down) that put the fist on point h; out = -1 elbow to the left, +1 to the right */
const RIG_SH = { armR: [30, 88], armL: [214, 88] }, RIG_FK = 0.68, RIG_L1 = 130, RIG_L2 = 178 * RIG_FK;   // forearms come toward the camera: drawn shorter
function rigIK(side, h, out) { const [sx, sy] = RIG_SH[side], dx = h[0] - sx, dy = h[1] - sy;
  const d = Math.min(Math.hypot(dx, dy), RIG_L1 + RIG_L2 - 1), th = Math.atan2(-dx, dy);
  const al = Math.acos((RIG_L1 * RIG_L1 + d * d - RIG_L2 * RIG_L2) / (2 * RIG_L1 * d)), be = Math.acos((RIG_L2 * RIG_L2 + d * d - RIG_L1 * RIG_L1) / (2 * RIG_L2 * d));
  const cand = [[th + al, th - be], [th - al, th + be]].map(([a, f]) => ({ a, f, ex: sx - RIG_L1 * Math.sin(a) }));
  const c = cand.sort((p, q) => out * (q.ex - p.ex))[0]; const deg = (r) => r * 180 / Math.PI;
  return [deg(c.a), deg(c.f - c.a)]; }
function rigHand(S, N, side, t, h, dur, ease) { const [a, b] = rigIK(side, h, side === "armR" ? -1 : 1);
  S.D.key(S.q(N + "-" + side), "--r", t, a, dur, ease || "sine.inOut"); S.D.key(S.q(N + "-" + side + "2"), "--r", t, b, dur, ease || "sine.inOut"); }
/* at the bench: one hand holds the box, the other works on it with the screwdriver, picks a part off the desk and puts it in.
   parts = [[name, [x, y]] ...] in the rig's own coordinates (drawn in the arms layer, under the fists) */
const BOX_L = [84, 282], BOX_W = [150, 258];
function rigBench(S, N, t0, t1, parts) { const q = (k) => S.q(N + "-" + k);
  S.D.key(q("armR2"), "--sy", t0, RIG_FK, 0); S.D.key(q("armL2"), "--sy", t0, RIG_FK, 0);
  rigHand(S, N, "armR", t0, BOX_L, 0); rigHand(S, N, "armL", t0, BOX_W, 0);
  S.D.key(q("head"), "--y", t0, 7, 0); S.D.key(q("head"), "--r", t0, 3, 0);
  let t = t0 + 0.25, k = 0, pi = 0; const tap = (n) => { for (let i = 0; i < n && t < t1 - 0.5; i++, k++) { rigHand(S, N, "armL", t, k % 2 ? BOX_W : [158, 270], 0.36); t += 0.4; } };
  while (t < t1 - 0.6) {
    tap(4); if (t > t1 - 2.2 || pi >= parts.length) { tap(99); break; }
    const [pn, pp] = parts[pi++], grip = [pp[0], pp[1] - 14], e = S.q(pn);
    rigHand(S, N, "armL", t, grip, 0.55); t += 0.75;                                     // reach and close the fist
    S.D.key(e, "--x", t, BOX_W[0] - grip[0], 0.55, "sine.inOut"); S.D.key(e, "--y", t, BOX_W[1] - grip[1], 0.55, "sine.inOut");
    rigHand(S, N, "armL", t, BOX_W, 0.55); t += 0.6;                                      // carry it to the box
    S.D.key(e, "--y", t, BOX_W[1] - grip[1] + 22, 0.25, "power2.in"); S.D.key(e, "opacity", t, 0, 0.25, "power2.in"); t += 0.3; }
  /* the holding hand only settles a little; the head follows the work */
  for (let u = t0 + 0.9, d = 1; u < t1 - 1; u += 1.3, d = -d) rigHand(S, N, "armR", u, [BOX_L[0] + d, BOX_L[1] - d], 1.2);
  for (let u = t0 + 1.2, d = 1; u < t1 - 1.2; u += 1.8, d = -d) S.D.key(q("head"), "--r", u, 3 + 2.5 * d, 1.4, "sine.inOut"); }

/* ---------- shadow people: pure black puppets, round head, arms and legs (any number, fully coded) ---------- */
const INK = "#000000", RIM = "#3b4656";
function shadowSVG(N, x, y, s, dir) {
  const seg = (id, l1, w1, l2, w2, foot) => `<g data-p="${N}-${id}"><rect x="${-w1 / 2}" y="${-w1 / 2}" width="${w1}" height="${l1 + w1 / 2}" rx="${w1 / 2}" fill="${INK}" stroke="${RIM}" stroke-width="2"/>
      <g transform="translate(0 ${l1})"><g data-p="${N}-${id}2"><rect x="${-w2 / 2}" y="${-w2 / 2}" width="${w2}" height="${l2 + w2 / 2}" rx="${w2 / 2}" fill="${INK}" stroke="${RIM}" stroke-width="2"/>
      ${foot ? `<ellipse cx="12" cy="${l2 + 4}" rx="22" ry="10" fill="${INK}" stroke="${RIM}" stroke-width="2"/>` : `<circle cx="0" cy="${l2 + 6}" r="${w2 * .62}" fill="${INK}" stroke="${RIM}" stroke-width="2"/>`}</g></g></g>`;
  return `<g data-p="${N}"><g transform="translate(${x} ${y}) scale(${dir * s} ${s})"><g data-p="${N}-bob">
    <g transform="translate(0 -150)">${seg("aB", 78, 24, 72, 20, 0)}</g>${seg("lB", 95, 30, 95, 26, 1)}
    <rect x="-36" y="-170" width="72" height="175" rx="30" fill="${INK}" stroke="${RIM}" stroke-width="2.5"/><circle cx="6" cy="-212" r="38" fill="${INK}" stroke="${RIM}" stroke-width="2.5"/>
    ${seg("lF", 95, 30, 95, 26, 1)}<g transform="translate(0 -150)">${seg("aF", 78, 24, 72, 20, 0)}</g></g></g></g>`; }
/* walk dx screen px between t0 and t1, step by step (keys follow each other, never overlap) */
function shadowWalk(S, N, t0, t1, dx, step) { step = step || 0.36; const q = (k) => S.q(N + "-" + k);
  S.D.key(S.q(N), "--x", t0, dx, t1 - t0, "none"); let k = 0, t = t0;
  for (; t < t1 - step * 0.5; t += step, k++) { const sw = k % 2 ? 1 : -1, d = Math.min(step, t1 - t);
    S.D.key(q("lF"), "--r", t, 24 * sw, d, "sine.inOut"); S.D.key(q("lB"), "--r", t, -24 * sw, d, "sine.inOut");
    S.D.key(q("lF2"), "--r", t, sw > 0 ? 0 : 30, d, "sine.inOut"); S.D.key(q("lB2"), "--r", t, sw > 0 ? 30 : 0, d, "sine.inOut");
    S.D.key(q("aF"), "--r", t, -20 * sw, d, "sine.inOut"); S.D.key(q("aB"), "--r", t, 20 * sw, d, "sine.inOut");
    if (k === 0) { S.D.key(q("aF2"), "--r", t, -22, d, "sine.inOut"); S.D.key(q("aB2"), "--r", t, -14, d, "sine.inOut"); }
    S.D.key(q("bob"), "--y", t, k % 2 ? -5 : 0, d, "sine.inOut"); }
  return t; }
/* a shadow person stops and points (front arm forward) */
function shadowPoint(S, N, t) { S.D.key(S.q(N + "-aF"), "--r", t, -95, 0.45, "power2.out"); S.D.key(S.q(N + "-aF2"), "--r", t, -6, 0.45, "power2.out"); }
/* recoil: the body leans back and the arms come up (an explosion off screen) */
function shadowRecoil(S, N, t) { S.D.key(S.q(N + "-bob"), "--r", t, -10, 0.2, "power3.out"); S.D.key(S.q(N + "-aF"), "--r", t + 0.02, -150, 0.25, "power3.out"); S.D.key(S.q(N + "-aF2"), "--r", t + 0.02, -60, 0.25, "power3.out"); }

/* ---------- sets ---------- */
const DESK = (lampX) => `${BG(PAL.ink)}${glow(lampX, 470, 760, 420, PAL.amber, .28)}${cone(lampX, 300, 900, 520, PAL.amber, .22)}
  <path d="M-200 760H2120V1300H-200Z" fill="#17110c"/><path d="M-200 760H2120" stroke="#3a2a1b" stroke-width="6"/>
  <g transform="translate(${lampX} 300)"><path d="M-70 0H70L40 -60H-40Z" fill="#20262e" stroke="#000" stroke-width="5"/><path d="M0 -60V-210M0 -210L-110 -330" stroke="#14181d" stroke-width="16"/><ellipse cx="0" cy="2" rx="62" ry="10" fill="${PAL.amber}" opacity=".9"/></g>`;
function PACKAGE(x, y, s, glowC) { return `<g transform="translate(${x} ${y}) scale(${s})">${glowC ? glow(0, -60, 420, 220, glowC, .45) : ""}
  <path d="M-260 -10L0 -110L260 -10L0 90Z" fill="#a47b4c" stroke="#000" stroke-width="7"/><path d="M-260 -10V120L0 220V90Z" fill="#6f4e2c" stroke="#000" stroke-width="7"/>
  <path d="M260 -10V120L0 220V90Z" fill="#8a6237" stroke="#000" stroke-width="7"/><path d="M-130 -60L130 40M130 -60L-130 40" stroke="#d8c39a" stroke-width="10" opacity=".55"/>
  <path d="M30 105L200 40V95L30 160Z" fill="${PAL.paper}" stroke="#000" stroke-width="4"/>
  <text x="60" y="120" transform="rotate(-21 60 120)" font-family="${HAND}" font-size="30" fill="#1d1a16">Prof. ——</text></g>`; }
const BOARD = () => { let m = `${BG("#0a0d12")}${glow(960, 420, 980, 520, PAL.cold, .18)}<rect x="210" y="110" width="1500" height="760" fill="#3a2c1e" stroke="#000" stroke-width="10"/>`;
  const papers = [[300, 170, 230, 160, -4], [560, 150, 170, 220, 3], [1260, 160, 220, 170, 5], [1480, 200, 170, 230, -3], [320, 560, 260, 180, 2], [1330, 560, 280, 200, -5], [700, 620, 200, 150, 6], [1060, 640, 180, 150, -6]];
  papers.forEach(([x, y, w, h, r]) => { m += `<g transform="rotate(${r} ${x + w / 2} ${y + h / 2})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${PAL.paper}" stroke="#000" stroke-width="4"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${x + 18}" y="${y + 30 + i * 24}" width="${w - 36 - (i % 2) * 40}" height="8" fill="#5b5245" opacity=".55"/>`).join("")}<circle cx="${x + w / 2}" cy="${y + 12}" r="9" fill="${PAL.red}" stroke="#000" stroke-width="3"/></g>`; });
  return m; };
const STRINGS = `<path d="M415 182L960 470L645 162M960 470L1370 172M960 470L1565 212M960 470L450 572M960 470L1470 572M960 470L800 632M960 470L1150 652" stroke="${PAL.red}" stroke-width="5" fill="none"/>`;
function HOODED(x, y, s) { return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-150 260C-150 60 -120 -40 0 -60C120 -40 150 60 150 260Z" fill="#101318" stroke="#000" stroke-width="8"/>
  <path d="M-150 260C-170 120 -150 -160 0 -170C150 -160 170 120 150 260" fill="#2a2f36" stroke="#000" stroke-width="10"/><ellipse cx="0" cy="-20" rx="92" ry="112" fill="#0b0d10"/>
  <path d="M-80 -40C-60 -60 -20 -60 -8 -36C-20 -10 -64 -10 -80 -40ZM80 -40C60 -60 20 -60 8 -36C20 -10 64 -10 80 -40Z" fill="#1d232b" stroke="#6d7a89" stroke-width="4"/><path d="M-8 -38H8" stroke="#6d7a89" stroke-width="4"/>
  <path d="M-60 40Q0 60 60 40" stroke="#2b3138" stroke-width="10" fill="none"/></g>`; }
const FOREST = (seed) => { let s = seed || 11; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280); let far = "", near = "";
  for (let i = 0; i < 34; i++) { const x = i * 62 - 60 + r() * 30, h = 260 + r() * 220; far += `<path d="M${x} ${700 - h}L${x - 46} 720H${x + 46}Z" fill="#101a26"/>`; }
  for (let i = 0; i < 12; i++) { const x = i * 190 - 120 + r() * 60, h = 520 + r() * 300; near += `<path d="M${x} ${900 - h}L${x - 90} 940H${x + 90}Z" fill="#060a10"/>`; }
  return { far, near }; };
const CABIN = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-170 0V-150L0 -260L170 -150V0Z" fill="#1d1510" stroke="#000" stroke-width="8"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M-165 ${-20 - i * 24}H165" stroke="#0c0906" stroke-width="5"/>`).join("")}
  <path d="M-200 -140L0 -290L200 -140" fill="none" stroke="#e9eef5" stroke-width="16"/><rect x="40" y="-120" width="70" height="60" fill="#f2b35a"/><path d="M75 -120V-60M40 -90H110" stroke="#1d1510" stroke-width="6"/>
  <rect x="-110" y="-110" width="60" height="110" fill="#0c0906"/><path d="M120 -230V-300H150V-205" fill="#16100c" stroke="#000" stroke-width="6"/></g>`;
const MOON = (x, y) => `${glow(x, y, 260, 260, "#dfe8f5", .35)}<circle cx="${x}" cy="${y}" r="62" fill="#e9eef5"/>`;
function NEWSPAPER(x, y, w, h, head, rot) { let m = `<g transform="rotate(${rot || 0} ${x + w / 2} ${y + h / 2})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#e4dcc8" stroke="#000" stroke-width="6"/>
  ${text(head, x + w / 2, y + h * .14, h * .08, "#121212", { w: 800, ls: 2 })}<rect x="${x + 24}" y="${y + h * .18}" width="${w - 48}" height="5" fill="#121212"/>`;
  const cols = 4, cw = (w - 48 - (cols - 1) * 18) / cols;
  for (let c = 0; c < cols; c++) for (let i = 0; i < 26; i++) { const yy = y + h * .23 + i * (h * .028); if (yy > y + h - 30) break; m += `<rect x="${x + 24 + c * (cw + 18)}" y="${yy}" width="${cw - (i % 5 === 4 ? cw * .4 : 0)}" height="${h * .011}" fill="#3b3833" opacity=".7"/>`; }
  return m + "</g>"; }
const PLANE = `<g><path d="M-400 -6C-280 -28 200 -30 370 -12" stroke="#c9d3df" stroke-width="5" fill="none" opacity=".55"/><path d="M-420 0C-300 -30 200 -34 380 -14C420 -10 440 0 420 10C380 30 -300 30 -420 0Z" fill="#5a6472" stroke="#1a1f26" stroke-width="6"/>
  <path d="M-40 0L-200 -170H-140L80 -6ZM-40 4L-200 170H-140L80 10Z" fill="#5a6472" stroke="#1a1f26" stroke-width="6"/><path d="M-380 -4L-450 -110H-400L-330 -10Z" fill="#5a6472" stroke="#1a1f26" stroke-width="6"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<rect x="${-260 + i * 52}" y="-12" width="18" height="10" rx="3" fill="#f2b35a" opacity=".85"/>`).join("")}</g>`;
function CLOUDS(y, c, n, seed) { let s = seed || 7; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280); let m = "";
  for (let i = 0; i < n; i++) m += `<ellipse cx="${r() * 2300 - 190}" cy="${y + r() * 120}" rx="${180 + r() * 260}" ry="${50 + r() * 50}" fill="${c}" opacity="${.5 + r() * .4}"/>`; return m; }
const FINGERPRINT = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${PAL.paper}" stroke-width="7" stroke-linecap="round">${[1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<path d="M${-i * 22} ${30 + i * 6}C${-i * 24} ${-i * 34} ${i * 24} ${-i * 34} ${i * 22} ${30 + i * 6}"/>`).join("")}</g>`;
const TYPEWRITER = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-330 0L-290 -150H290L330 0Z" fill="#14181e" stroke="#000" stroke-width="8"/><rect x="-360" y="0" width="720" height="70" rx="14" fill="#0d1014" stroke="#000" stroke-width="8"/>
  ${[0, 1, 2].map((r) => [...Array(11)].map((_, i) => `<circle cx="${-250 + i * 50 + r * 14}" cy="${-40 + r * 30 - 60}" r="15" fill="#d8d2c3" stroke="#000" stroke-width="4"/>`).join("")).join("")}
  <rect x="-300" y="-190" width="600" height="40" rx="18" fill="#1f252d" stroke="#000" stroke-width="7"/></g>`;
/* a handwritten letter: illegible ink lines only (no invented quotation) */
const LETTER = (x, y, w, h, rot, seed) => { let s = seed || 2; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280); let m = "";
  for (let i = 0; i < 13; i++) { let d = `M${x + 40} ${y + 80 + i * 50}`; for (let k = 0; k < 9; k++) d += `q${12 + r() * 14} ${-16 - r() * 10} ${30 + r() * 24} ${r() * 6 - 3}`; m += `<path d="${d}" stroke="#22303f" stroke-width="4" fill="none" opacity=".85"/>`; }
  return `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ece3cc" stroke="#000" stroke-width="5"/>${m}</g>`; };

/* ---------- soft cuts: every shot rises out of black and sinks back into black (applied after all shots) ----------
   a cut on a new sentence breathes longer than a cut inside a sentence; o.fade = [in, out] overrides a shot. */
const _shot = D.shot;
D.shot = (o) => { const S = _shot(o); S.fadeSpec = o.fade || [
  Array.isArray(o.a) && o.a.length === 2 ? 0.55 : typeof o.a === "number" ? 0 : 0.3,
  Array.isArray(o.b) && o.b.length === 2 ? 0.4 : o.b === "end" ? 1.6 : 0.22]; return S; };
function softCuts() { D.shots.forEach((S) => { const [fi, fo] = S.fadeSpec; const n = "blk-" + S.id;
  S.layer(`<g data-p="${n}">${rect(-400, -400, 2720, 1880, "#000")}</g>`, 0); const e = S.q(n);
  S.D.key(e, "opacity", S.t0, fi > 0 ? 1 : 0, 0);
  if (fi > 0) S.D.key(e, "opacity", S.t0, 0, fi, "sine.out");
  S.D.key(e, "opacity", S.t1 - fo, 1, fo, "sine.in"); }); }

/* =================================== SHOTS =================================== */

/* 1. Cold open: black, typewriter, case file number, stamp */
D.shot({ id: "intro", a: 0, b: ["s1", 0], fade: [0, 1.1], bg: { layers: [{ depth: 0, svg: BG("#030304") }] },
  build(S) {
    S.layer(glow(960, 470, 900, 360, "#2a3446", .35), 0);
    const t1 = typed(S, "t-brand", "DARK FILES", 960, 390, 120, "#e9e2d2", S.t0 + 0.3, 14, { ls: 26, w: 800 });
    S.layer(`<g transform="translate(560 0)"><g data-p="ul2"><g transform="translate(-560 0)">${rect(560, 425, 800, 4, PAL.red)}</g></g></g>`, 1);
    S.D.key(S.q("ul2"), "--sx", S.t0, 0, 0); S.D.key(S.q("ul2"), "--sx", t1, 1, 0.5, "power3.out");
    const t2 = typed(S, "t-case", "CASE FILE 00_1", 960, 530, 54, PAL.paper, t1 + 0.25, 20, { ls: 14, w: 700 });
    const t3 = typed(S, "t-name", "THE UNABOMBER", 960, 640, 76, "#f2ece0", t2 + 0.15, 18, { ls: 16, w: 800 });
    stamp(S, "st-class", "CLASSIFIED", 1360, 760, t3 + 0.35, -9, 58);
    S.layer(vign(.9), 1);
  } });

/* 2. "...sending death through the mail." - a package under the lamp */
D.shot({ id: "package", a: ["s1", 0], b: W("s2", 3), fade: [1.0, 0.22], bg: { layers: [{ depth: 0.2, svg: DESK(1180) }] }, cam: { from: [0, 0, 0.02], to: [40, 30, 0.16] },
  build(S) {
    S.layer(part("pkg", 980, 600, PACKAGE(980, 600, 1.25)), 0.6);
    S.layer(`<g data-p="lamp">${glow(1180, 330, 240, 120, PAL.amber, .45)}</g>`, 0.3); flicker(S, "lamp", S.t0, S.t1, 3);
    S.layer(part("yrs", 360, 200, text("1978 — 1995", 360, 215, 64, PAL.paper, { anchor: "middle", ls: 8, font: FONT })), 0);
    popIn(S, "yrs", D.T("s1", 0.1));
    S.layer(vign(.9), 1);
  } });

/* 3. hand-carved wood */
D.shot({ id: "wood", a: W("s2", 3), b: W("s2", 5), bg: { layers: [{ depth: 0, svg: BG("#1a120b") }] }, cam: { from: [0, 0, 0.1], to: [-60, 0, 0.22] },
  build(S) { let g = ""; for (let i = 0; i < 40; i++) g += `<path d="M-200 ${i * 34}C400 ${i * 34 + 30} 900 ${i * 34 - 26} 2200 ${i * 34 + 12}" stroke="${i % 3 ? "#3d2a18" : "#5b3f22"}" stroke-width="${6 + (i % 4) * 3}" fill="none"/>`;
    S.layer(g + `<ellipse cx="1240" cy="520" rx="90" ry="50" fill="none" stroke="#2a1b0e" stroke-width="10"/>` + glow(700, 420, 700, 380, PAL.amber, .22), 0.5);
    S.layer(text("HAND-CARVED", 960, 150, 52, PAL.paper, { ls: 22, op: .9 }), 0); S.layer(vign(.95), 1); } });

/* 4. careful handwriting */
D.shot({ id: "label", a: W("s2", 5), b: W("s2", 7), bg: { layers: [{ depth: 0, svg: BG("#7a5634") }] }, cam: { from: [-30, 0, 0.06], to: [30, 0, 0.14] },
  build(S) { S.layer(`<g transform="rotate(-4 960 540)"><rect x="380" y="250" width="1160" height="560" fill="${PAL.paper}" stroke="#000" stroke-width="8"/>
      <text x="460" y="420" font-family="${HAND}" font-size="96" fill="#1c2633">Prof. —— ——</text><text x="460" y="540" font-family="${HAND}" font-size="80" fill="#1c2633">Department of ——</text>
      <text x="460" y="650" font-family="${HAND}" font-size="80" fill="#1c2633">—— University</text>${rect(380, 720, 1160, 8, "#1c2633", .4)}</g>`, 0.6);
    S.layer(vign(.9), 1); } });

/* 5. "...and inside each one, a bomb." */
D.shot({ id: "bomb", a: W("s2", 7), b: ["s3", 0], bg: { layers: [{ depth: 0, svg: BG("#030304") }] }, cam: { from: [0, 0, 0.05], to: [0, 0, 0.3] },
  build(S) { S.layer(part("pk2", 960, 540, PACKAGE(960, 520, 1.4, PAL.red)), 0.7);
    S.layer(`<g data-p="redwash" style="opacity:0">${rect(-300, -300, 2520, 1680, PAL.red)}</g>`, 0);
    const tb = D.W("s2", 12); flash(S, tb, "#fff", 0.5); S.D.key(S.q("redwash"), "opacity", tb, 0.28, 0.05, "none"); S.D.key(S.q("redwash"), "opacity", tb + 0.1, 0.12, 0.6, "power2.out");
    S.layer(vign(.95), 1); } });

/* 6. the FBI board - a name before a face */
D.shot({ id: "board", a: ["s3", 0], b: ["s4", 0], bg: { layers: [{ depth: 0.25, svg: BOARD() }] }, cam: { from: [0, 0, 0.0], to: [0, -10, 0.2] },
  build(S) { S.layer(`<g data-p="str">${STRINGS}</g>`, 0.25); S.D.key(S.q("str"), "opacity", S.t0, 0, 0); S.D.key(S.q("str"), "opacity", S.t0 + 0.4, 1, 1.2, "power1.out");
    S.layer(part("hood", 960, 470, `<rect x="820" y="300" width="280" height="340" fill="#d6ccb6" stroke="#000" stroke-width="6"/>${HOODED(960, 470, .78)}${text("?", 960, 640, 60, PAL.red, { w: 800 })}`), 0.25);
    S.layer(part("fbi", 960, 70, text("FEDERAL BUREAU OF INVESTIGATION", 960, 80, 34, PAL.cold, { ls: 10, w: 700 })), 0);
    S.layer(part("una", 960, 540, `<rect x="420" y="480" width="1080" height="120" fill="#050608" opacity=".9"/>${text("THE UNABOMBER", 960, 565, 92, "#f2ece0", { ls: 18, w: 800 })}`), 0);
    const tn = D.W("s3", 13); popIn(S, "una", tn, 1.4); flash(S, tn, "#fff", 0.25);
    S.layer(vign(.9), 1); } });

/* 7. both sides: HIM | THEM */
D.shot({ id: "split", a: ["s4", 0], b: ["s5", 0], bg: { layers: [{ depth: 0, svg: `${BG(PAL.ink)}${glow(480, 520, 600, 520, PAL.red, .4)}${glow(1440, 520, 600, 520, "#3d6ea8", .45)}` }] },
  build(S) { S.layer(`<defs>${tint("tR", 1.15, .72, .7, 1)}${tint("tB", .72, .86, 1.15, 1)}</defs>`, 0);
    S.layer(part("him", 480, 1080, img("crim_front", 480, 1110, 930, { filter: "tR" })), 0.7);
    S.layer(part("them", 1440, 1080, img("det_front", 1440, 1110, 930, { filter: "tB" })), 0.7);
    S.layer(`<g transform="translate(960 0)"><g data-p="div"><path d="M0 -40V1120" stroke="#e9e2d2" stroke-width="5"/></g></g>`, 1);
    S.D.key(S.q("div"), "--sy", S.t0, 0, 0); S.D.key(S.q("div"), "--sy", S.t0, 1, 0.45, "power3.out");
    S.layer(part("lh", 480, 140, text("HIM", 480, 165, 82, PAL.red, { ls: 22 })), 1); S.layer(part("lt", 1440, 140, text("THEM", 1440, 165, 82, PAL.cold, { ls: 22 })), 1);
    popIn(S, "lh", S.t0 + 0.2); popIn(S, "lt", S.t0 + 0.45); drift(S, "him", S.t0, S.t1, 30, 0, 1.04); drift(S, "them", S.t0, S.t1, -30, 0, 1.04);
    S.layer(vign(.85), 1); } });

/* 8. Montana: the forest at night */
D.shot({ id: "forest", a: ["s5", 0], b: W("s5", 7), cam: { from: [-80, 0, 0.02], to: [60, -10, 0.12] },
  bg: { layers: [{ depth: 0.05, svg: `${BG("#08111c")}${MOON(1560, 180)}` }, { depth: 0.25, svg: FOREST(11).far + rect(-300, 700, 2520, 600, "#0b141f") }, { depth: 0.5, svg: CABIN(1080, 760, 1) + glow(1150, 690, 160, 90, PAL.amber, .45) }, { depth: 0.9, svg: FOREST(29).near }] },
  build(S) { S.layer(`<g data-p="sn">${snow(160, 4)}</g>`, 1.1); drift(S, "sn", S.t0, S.t1, -40, 160);
    S.layer(`<g data-p="fog">${glow(960, 860, 1400, 160, "#9fb6d4", .18)}</g>`, 0.7); drift(S, "fog", S.t0, S.t1, 120, 0);
    S.layer(vign(.9), 1); } });

/* 9. the cabin: no electricity, no water, no neighbours */
D.shot({ id: "cabin", a: W("s5", 7), b: ["s6", 0], cam: { from: [0, 0, 0.08], to: [0, -20, 0.2] },
  bg: { layers: [{ depth: 0.1, svg: `${BG("#08111c")}${FOREST(5).far}${rect(-300, 760, 2520, 600, "#d9e1ea", .16)}` }, { depth: 0.5, svg: CABIN(960, 860, 2.1) + glow(1120, 640, 260, 150, PAL.amber, .5) }] },
  build(S) { S.layer(`<g data-p="sn2">${snow(220, 9)}</g>`, 1.1); drift(S, "sn2", S.t0, S.t1, -30, 140);
    [["NO ELECTRICITY", 8, 250], ["NO RUNNING WATER", 11, 340], ["NO NEIGHBORS", 13, 430]].forEach(([t, w, y], i) => {
      S.layer(part("nl" + i, 320, y, text(t, 120, y, 50, PAL.paper, { anchor: "start", ls: 10 })), 1); popIn(S, "nl" + i, D.W("s5", w), 1.25); });
    S.layer(vign(.9), 1); } });

/* 10. inside: a former mathematics professor works by lamplight - the cutout puppet at his workbench */
D.shot({ id: "inside", a: ["s6", 0], b: ["s7", 0], cam: { from: [0, 0, 0.04], to: [-50, -20, 0.2] },
  bg: { layers: [{ depth: 0.15, svg: `${BG("#0b0806")}${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `<path d="M-200 ${80 + i * 100}H2120" stroke="#1a120c" stroke-width="40"/>`).join("")}${glow(760, 520, 760, 520, PAL.amber, .34)}` }] },
  build(S) { S.layer(rigSVG("cr", 800, 232, 1.2, "body"), 0.55); rigBreath(S, "cr", S.t0, S.t1);
    S.layer(`<path d="M-200 610H2120V1300H-200Z" fill="#140d08"/><path d="M-200 610H2120" stroke="#4a3220" stroke-width="8"/>
      <g transform="translate(946 572)"><rect x="-70" y="-10" width="140" height="50" fill="#6f4e2c" stroke="#000" stroke-width="5"/><path d="M-70 -10L-50 -30H90L70 -10Z" fill="#8a6237" stroke="#000" stroke-width="5"/></g>
      <path d="M850 610C890 585 910 630 940 602S1000 585 1030 610" stroke="#b33" stroke-width="4" fill="none"/><path d="M870 610c20-14 40 6 60-8" stroke="#3a6ea8" stroke-width="4" fill="none"/>
      ${[0, 1, 2, 3].map((i) => `<rect x="${330 + i * 60}" y="${580 - i * 6}" width="44" height="60" fill="#5a4630" stroke="#000" stroke-width="4"/>`).join("")}
      <g transform="translate(640 580)"><path d="M-70 0H70L40 -60H-40Z" fill="#20262e" stroke="#000" stroke-width="5"/><path d="M0 -60V-200" stroke="#14181d" stroke-width="14"/></g>`, 0.55);
    S.layer(`<g data-p="lmp">${glow(640, 530, 360, 220, PAL.amber, .55)}</g>`, 0.6); flicker(S, "lmp", S.t0, S.t1, 8);
    const PIPE = part("cr-p1", 212, 300, `<rect x="198" y="293" width="30" height="15" rx="3" fill="#7d8790" stroke="#000" stroke-width="3"/><rect x="194" y="291" width="6" height="19" fill="#5d666e" stroke="#000" stroke-width="2"/><rect x="226" y="291" width="6" height="19" fill="#5d666e" stroke="#000" stroke-width="2"/>`);
    const BATT = part("cr-p2", 246, 299, `<rect x="238" y="288" width="16" height="22" fill="#b8892e" stroke="#000" stroke-width="3"/><rect x="238" y="288" width="16" height="7" fill="#2a2a2a"/>`);
    S.layer(rigSVG("cr", 800, 232, 1.2, "arms", PIPE + BATT), 0.55);
    rigBench(S, "cr", S.t0, S.t1, [["cr-p1", [212, 300]], ["cr-p2", [246, 299]]]);
    S.layer(part("prof", 420, 150, text("FORMER MATH PROFESSOR", 420, 165, 40, PAL.paper, { ls: 8 })), 0); popIn(S, "prof", D.W("s6", 2));
    S.layer(vign(.92), 1); } });

/* 11. "He carves his own parts" - the face in shadow */
D.shot({ id: "face", a: ["s7", 0], b: W("s7", 5), bg: { layers: [{ depth: 0, svg: BG("#020203") }] }, cam: { from: [0, 0, 0.0], to: [0, 0, 0.12] },
  build(S) { const c = CAST.crim_face, h = 1180, w = h * c.w / c.h;
    S.layer(part("cf", 960, 540, `<image href="${c.src}" x="${960 - w / 2}" y="${540 - h / 2}" width="${w}" height="${h}"/>`), 0.6);
    S.layer(`${glow(960, 540, 900, 700, "#000", 0)}<rect x="-300" y="-300" width="${960 - w / 2 + 300 + 30}" height="1680" fill="#020203"/><rect x="${960 + w / 2 - 30}" y="-300" width="1500" height="1680" fill="#020203"/>`, 0.6);
    S.layer(vign(.98), 1); } });

/* 12. no fingerprints */
D.shot({ id: "prints", a: W("s7", 5), b: W("s7", 9), bg: { layers: [{ depth: 0, svg: `${BG("#0a0d12")}${glow(960, 520, 700, 460, PAL.cold, .2)}` }] }, cam: { from: [0, 0, 0.05], to: [0, 0, 0.12] },
  build(S) { S.layer(part("fp", 960, 520, FINGERPRINT(960, 560, 1.6)), 0.6);
    S.layer(part("x", 960, 520, `<path d="M700 260L1220 780M1220 260L700 780" stroke="${PAL.red}" stroke-width="34" stroke-linecap="round"/>`), 0.8);
    const tx = D.W("s7", 8); const e = S.q("x"); e.style.visibility = "hidden"; S.D.tl.set(e, { visibility: "visible" }, tx);
    S.D.key(e, "--s", tx, 1.6, 0); S.D.key(e, "--s", tx, 1, 0.14, "power4.in"); S.layer(vign(.9), 1); } });

/* 13. false clues: arrows that point the wrong way */
D.shot({ id: "clues", a: W("s7", 9), b: ["s8", 0], bg: { layers: [{ depth: 0.2, svg: `${BG("#cfc3a6")}${[...Array(14)].map((_, i) => `<path d="M${i * 150 - 100} -100L${i * 150 + 200} 1200" stroke="#b5a785" stroke-width="3"/>`).join("")}${[...Array(9)].map((_, i) => `<path d="M-200 ${i * 140}H2200" stroke="#b5a785" stroke-width="3"/>`).join("")}` }] }, cam: { from: [60, 0, 0.04], to: [-60, 0, 0.14] },
  build(S) { const arrows = [[300, 300, 20], [640, 520, -30], [1000, 330, 160], [1320, 640, 200], [1600, 380, -150]];
    arrows.forEach(([x, y, r], i) => { S.layer(part("ar" + i, x, y, `<g transform="rotate(${r} ${x} ${y})"><path d="M${x - 120} ${y}H${x + 80}" stroke="${PAL.red}" stroke-width="16"/><path d="M${x + 60} ${y - 40}L${x + 130} ${y}L${x + 60} ${y + 40}Z" fill="${PAL.red}"/></g>`), 0.5);
      popIn(S, "ar" + i, D.W("s7", 11) + i * 0.32, 1.6); });
    S.layer(part("fc", 960, 150, text("FALSE CLUES", 960, 175, 76, "#1b1b1b", { ls: 20 })), 0); popIn(S, "fc", D.W("s7", 12));
    S.layer(vign(.7), 1); } });

/* 14a. 1978: a university near Chicago - students walk, the first bomb goes off */
D.shot({ id: "campus", a: ["s8", 0], b: W("s8", 7), cam: { from: [0, 0, 0.02], to: [30, 0, 0.1] },
  bg: { layers: [{ depth: 0.05, svg: `${BG("#0b1018")}` }, { depth: 0.25, svg: `<path d="M220 700V330L560 210L900 330V700Z" fill="#141c26" stroke="#000" stroke-width="8"/>${[0, 1, 2, 3].map((i) => `<rect x="${290 + i * 150}" y="400" width="80" height="110" fill="${i === 2 ? "#e0a24a" : "#0b1018"}" opacity=".9"/>`).join("")}
      <path d="M1100 700V380H1720V700Z" fill="#121a24" stroke="#000" stroke-width="8"/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${1140 + i * 95}" y="440" width="50" height="80" fill="#0b1018"/>`).join("")}` },
                     { depth: 0.5, svg: `${rect(-300, 700, 2520, 500, "#0d1118")}<path d="M-300 760H2220" stroke="#1d2530" stroke-width="6"/>` }] },
  build(S) { S.layer(shadowSVG("st1", 200, 830, 1.0, 1) + shadowSVG("st2", 60, 845, 0.94, 1) + shadowSVG("st3", 1760, 840, 0.96, -1), 0.7);
    const tb = D.W("s8", 4); shadowWalk(S, "st1", S.t0, tb, 520); shadowWalk(S, "st2", S.t0, tb, 520, 0.4); shadowWalk(S, "st3", S.t0, tb, -520, 0.38);
    flash(S, tb, "#fff", 0.6); S.layer(`<g data-p="smk" style="opacity:0">${glow(1400, 420, 420, 260, "#a8b2c0", .55)}${glow(1300, 360, 300, 200, "#7b8594", .5)}</g>`, 0.3);
    S.D.key(S.q("smk"), "opacity", tb, 1, 0.6, "power2.out"); ["st1", "st2", "st3"].forEach((n) => shadowRecoil(S, n, tb + 0.05));
    S.layer(vign(.9), 1); } });

/* 14b. THEM: the detective's office */
D.shot({ id: "office78", a: W("s8", 7), b: ["s9", 0], cam: { from: [0, 0, 0.03], to: [50, 0, 0.14] },
  bg: { layers: [{ depth: 0.1, svg: `${BG("#070b11")}<rect x="1180" y="120" width="560" height="520" fill="#24405f"/>${[...Array(12)].map((_, i) => `<rect x="1180" y="${130 + i * 42}" width="560" height="18" fill="#0b121c"/>`).join("")}` },
                     { depth: 0.2, svg: `<g opacity=".55">${rain(60, 21, .5)}</g>` }, { depth: 0.35, svg: DESK(640).replace(BG(PAL.ink), "") }] },
  build(S) { S.layer(`<defs>${tint("tC", .8, .9, 1.1, .9)}</defs>`, 0);
    S.layer(part("det", 1460, 1000, img("det_pockets", 1460, 1120, 900, { filter: "tC" })), 0.6); drift(S, "det", S.t0, S.t1, -20, 0, 1.03);
    S.layer(`${NEWSPAPER(330, 540, 420, 260, "BOMB AT UNIVERSITY", -6)}`, 0.7);
    S.layer(vign(.9), 1); } });

/* 15. 1979: a bomb in the cargo hold of a passenger jet */
D.shot({ id: "jet", a: ["s9", 0], b: ["s10", 0], cam: { from: [0, 0, 0.02], to: [0, 0, 0.1] },
  bg: { layers: [{ depth: 0.05, svg: `${BG("#060b14")}${MOON(300, 200)}` }, { depth: 0.3, svg: CLOUDS(720, "#15202f", 14, 3) }, { depth: 0.9, svg: CLOUDS(900, "#1d2a3c", 12, 8) }] },
  build(S) { S.layer(part("plane", 960, 470, `<g transform="translate(960 470)">${PLANE}</g>`), 0.6); drift(S, "plane", S.t0, S.t1, 260, -40);
    S.layer(part("smoke", 1000, 520, `${glow(1000, 520, 190, 90, "#9aa4b2", .8)}${glow(860, 545, 260, 110, "#7d8796", .7)}${glow(680, 570, 330, 140, "#5d6674", .6)}`), 0.6);
    const ts = D.W("s9", 4); const sm = S.q("smoke"); sm.style.opacity = "0"; S.D.key(sm, "opacity", ts, 0, 0); S.D.key(sm, "opacity", ts, 1, 1.2, "power1.out"); drift(S, "smoke", ts, S.t1, 200, -30, 1.3);
    S.layer(vign(.9), 1); } });

/* 16. Universities. Airlines. -> UNABOM */
D.shot({ id: "unabom", a: ["s10", 0], b: ["s11", 0], bg: { layers: [{ depth: 0.1, svg: `${BG("#0a0d12")}<rect x="260" y="120" width="1400" height="700" fill="#c9a86a" stroke="#000" stroke-width="10"/><rect x="260" y="80" width="420" height="70" fill="#c9a86a" stroke="#000" stroke-width="10"/>` }] }, cam: { from: [0, 0, 0.02], to: [0, 0, 0.12] },
  build(S) { S.layer(part("u1", 960, 340, `${text("UN", 700, 380, 150, PAL.red, { w: 800 })}${text("IVERSITY", 1090, 380, 110, "#2a2016", { w: 800, ls: 6 })}`), 0.4); popIn(S, "u1", D.W("s10", 0));
    S.layer(part("u2", 960, 520, `${text("A", 700, 560, 150, PAL.red, { w: 800 })}${text("IRLINE", 1050, 560, 110, "#2a2016", { w: 800, ls: 6 })}`), 0.4); popIn(S, "u2", D.W("s10", 1));
    S.layer(part("u3", 960, 700, `${text("BOM", 760, 740, 150, PAL.red, { w: 800 })}${text("BER", 1140, 740, 110, "#2a2016", { w: 800, ls: 6 })}`), 0.4); popIn(S, "u3", D.W("s10", 3));
    stamp(S, "st-un", "UNABOM", 1340, 230, D.W("s10", 9), 8, 90); S.layer(vign(.85), 1); } });

/* 17. (the map is a Timeline clip - Map Motion - over s11) then: three killed, twenty-three wounded */
D.shot({ id: "toll", a: ["s12", 0], b: W("s12", 5), bg: { layers: [{ depth: 0, svg: `${BG("#060709")}${glow(960, 540, 900, 500, PAL.red, .18)}` }] }, cam: { from: [0, 0, 0.02], to: [0, 0, 0.08] },
  build(S) { bigCounter(S, "k1", 3, 560, 520, D.W("s12", 0), 0.9, "KILLED", PAL.red);
    bigCounter(S, "k2", 23, 1360, 520, D.W("s12", 3), 1.2, "WOUNDED", "#e9e2d2");
    S.layer(`<path d="M960 300V700" stroke="#3a3f47" stroke-width="3"/>`, 1);
    S.layer(text("SOURCE: FBI", 960, 790, 22, "#8f8a80", { ls: 6, w: 600 }), 1); S.layer(vign(.9), 1); } });

/* 18. and still, no face */
D.shot({ id: "noface", a: W("s12", 5), b: ["s13", 0], bg: { layers: [{ depth: 0, svg: `${BG("#05070a")}${glow(960, 480, 600, 500, PAL.cold, .25)}` }] }, cam: { from: [0, 0, 0.0], to: [0, 0, 0.16] },
  build(S) { S.layer(part("hd", 960, 540, HOODED(960, 560, 1.7)), 0.6);
    S.layer(part("q", 960, 520, text("?", 960, 600, 260, PAL.red, { w: 800 })), 0.8); popIn(S, "q", D.W("s12", 7), 1.8); S.layer(vign(.95), 1); } });

/* 19. the manhunt: strings, papers, the detective walks the board */
D.shot({ id: "hunt", a: ["s13", 0], b: ["s14", 0], bg: { layers: [{ depth: 0.25, svg: BOARD() }] }, cam: { from: [-60, 0, 0.1], to: [60, -10, 0.2] },
  build(S) { S.layer(`<g data-p="st2">${STRINGS}</g>`, 0.25); S.D.key(S.q("st2"), "opacity", S.t0, 0.2, 0); S.D.key(S.q("st2"), "opacity", S.t0, 1, 2, "power1.out");
    S.layer(shadowSVG("ag1", -120, 900, 1.15, 1) + shadowSVG("ag2", 2040, 910, 1.08, -1) + shadowSVG("ag3", -380, 920, 1.0, 1), 1.0); shadowWalk(S, "ag1", S.t0, S.t1, 1500, 0.38); shadowWalk(S, "ag2", S.t0 + 0.4, S.t1, -1400, 0.4); shadowWalk(S, "ag3", S.t0 + 1.2, S.t1, 1100, 0.36);
    S.layer(`<g transform="translate(960 0)"><g data-p="bar"><g transform="translate(-960 0)"><rect x="360" y="96" width="1200" height="6" fill="${PAL.red}"/></g></g></g>${text("1978", 330, 110, 34, PAL.paper, { anchor: "end" })}${text("1995", 1590, 110, 34, PAL.paper, { anchor: "start" })}`, 0);
    S.D.key(S.q("bar"), "--sx", S.t0, 0, 0); S.D.key(S.q("bar"), "--sx", S.t0 + 0.3, 1, S.dur - 0.6, "none");
    S.layer(part("yr17", 960, 205, `<rect x="560" y="150" width="800" height="110" fill="#050608" opacity=".88"/>${text("17 YEARS", 960, 230, 70, "#f2ece0", { ls: 18 })}`), 0); popIn(S, "yr17", D.W("s13", 8));
    S.layer(vign(.9), 1); } });

/* 20. HIM: 1995, the demand - the typewriter */
D.shot({ id: "demand", a: ["s14", 0], b: ["s15", 0], bg: { layers: [{ depth: 0.1, svg: `${BG("#0a0504")}${glow(960, 420, 900, 520, PAL.red, .32)}` }] }, cam: { from: [0, 0, 0.04], to: [0, 30, 0.16] },
  build(S) { S.layer(`<rect x="560" y="90" width="800" height="560" fill="#ece3cc" stroke="#000" stroke-width="6"/>`, 0.45);
    let t = D.W("s14", 6); t = typed(S, "d1", "PUBLISH IT", 960, 260, 64, "#1a1a1a", t, 12, { ls: 8, depth: 0.45 });
    t = typed(S, "d2", "AND THE BOMBINGS", 960, 380, 52, "#1a1a1a", D.W("s14", 12), 14, { ls: 6, depth: 0.45 });
    typed(S, "d3", "WILL STOP.", 960, 480, 52, PAL.red, t + 0.15, 12, { ls: 6, depth: 0.45 });
    S.layer(TYPEWRITER(960, 900), 0.7); S.layer(part("yr95", 1650, 150, text("1995", 1650, 170, 70, PAL.red, { ls: 10 })), 1); popIn(S, "yr95", D.W("s14", 2));
    S.layer(vign(.9), 1); } });

/* 21. THEM: a choice no one expects */
D.shot({ id: "choice", a: ["s15", 0], b: W("s15", 8), bg: { layers: [{ depth: 0, svg: BG("#05070a") }] }, cam: { from: [0, 0, 0.0], to: [0, 0, 0.1] },
  build(S) { const c = CAST.det_face, h = 1150, w = h * c.w / c.h;
    S.layer(part("df", 1100, 540, `<defs>${tint("tC2", .85, .92, 1.1, .95)}</defs><image href="${c.src}" x="${1100 - w / 2}" y="${540 - h / 2}" width="${w}" height="${h}" filter="url(#tC2)"/>`), 0.6);
    S.layer(`<rect x="-300" y="-300" width="${1100 - w / 2 + 300 + 20}" height="1680" fill="#05070a"/>`, 0.6);
    S.layer(part("fbi2", 420, 540, `${text("FBI", 420, 520, 110, PAL.cold, { ls: 20 })}${text("DECISION", 420, 600, 44, PAL.paper, { ls: 14 })}`), 1); popIn(S, "fbi2", D.W("s15", 4));
    S.layer(vign(.95), 1); } });

/* 22. "...tells the newspapers to print it." */
D.shot({ id: "print", a: W("s15", 8), b: ["s16", 0], bg: { layers: [{ depth: 0, svg: BG("#0b0d10") }] }, cam: { from: [0, 0, 0.05], to: [0, 0, 0.2] },
  build(S) { [[420, 120, -9], [760, 260, 6], [1080, 140, -4]].forEach(([x, y, r], i) => { S.layer(part("np" + i, x + 300, y + 330, NEWSPAPER(x, y, 600, 660, "THE MANIFESTO", r)), 0.5 + i * 0.1); popIn(S, "np" + i, D.W("s15", 9 + i * 2), 1.3); });
    S.layer(vign(.9), 1); } });

/* 23. thirty-five thousand words, read by millions */
D.shot({ id: "words", a: ["s16", 0], b: ["s17", 0], bg: { layers: [{ depth: 0, svg: `${BG("#0b0d10")}${glow(960, 600, 900, 500, PAL.amber, .14)}` }] }, cam: { from: [0, 0, 0.3], to: [0, 0, -0.05] },
  build(S) { let m = ""; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) m += NEWSPAPER(-120 + c * 360, 280 + r * 260, 320, 230, "MANIFESTO", (r + c) % 2 ? 3 : -3);
    S.layer(m, 0.5); S.layer(`<rect x="460" y="330" width="1000" height="330" fill="#050608" opacity=".9"/>`, 1);
    bigCounter(S, "kw", 35000, 960, 560, S.t0 + 0.1, 1.4, "WORDS", "#e9e2d2", (v) => v.toLocaleString("en-US")); S.layer(part("mil", 960, 175, `<rect x="560" y="120" width="800" height="110" fill="#050608" opacity=".88"/>${text("READ BY MILLIONS", 960, 197, 62, "#f2ece0", { ls: 16 })}`), 1); popIn(S, "mil", D.W("s16", 3)); S.layer(vign(.85), 1); } });

/* 24. a quiet house in New York */
D.shot({ id: "house", a: ["s17", 0], b: W("s17", 8), cam: { from: [0, 0, 0.02], to: [-40, 0, 0.12] },
  bg: { layers: [{ depth: 0.05, svg: `${BG("#08101b")}${MOON(1500, 170)}` }, { depth: 0.3, svg: `<path d="M560 980V520L960 300L1360 520V980Z" fill="#141b25" stroke="#000" stroke-width="10"/><path d="M520 540L960 290L1400 540" fill="none" stroke="#2a3443" stroke-width="18"/>
      <rect x="660" y="600" width="200" height="170" fill="#f0b45c"/><path d="M760 600V770M660 685H860" stroke="#141b25" stroke-width="10"/><rect x="1060" y="600" width="200" height="170" fill="#0c1118"/><rect x="900" y="800" width="120" height="180" fill="#0c1118"/>` + glow(760, 690, 260, 180, PAL.amber, .35) },
                     { depth: 0.8, svg: `<g opacity=".7">${rain(90, 33, .45)}</g>${rect(-300, 960, 2520, 400, "#05080d")}` }] },
  build(S) { S.layer(vign(.9), 1); } });

/* 25. one man reads a few lines - and goes cold */
D.shot({ id: "reader", a: W("s17", 8), b: ["s18", 0], bg: { layers: [{ depth: 0.1, svg: `${BG("#120c08")}${glow(760, 460, 700, 520, PAL.amber, .35)}` }] }, cam: { from: [0, 0, 0.04], to: [0, -20, 0.22] },
  build(S) { S.layer(`<defs>${tint("tW", 1.1, .92, .75, .9)}</defs>`, 0);
    S.layer(part("bro", 960, 1080, img("bro_front", 960, 1240, 1050, { filter: "tW" })), 0.55);
    S.layer(NEWSPAPER(730, 470, 460, 280, "THE MANIFESTO", -4), 0.7);
    S.layer(`<g data-p="cold" style="opacity:0">${rect(-300, -300, 2520, 1680, "#2c5a8f")}</g>`, 0.0);
    const tc = D.W("s17", 15); S.D.key(S.q("cold"), "opacity", tc, 0.32, 1.2, "power2.inOut");
    S.layer(vign(.92), 1); } });

/* 26. he knows these words - letters from his own brother */
D.shot({ id: "letters", a: ["s18", 0], b: ["s19", 0], bg: { layers: [{ depth: 0.05, svg: `${BG("#070a0f")}${glow(960, 540, 900, 520, PAL.cold, .2)}` }] }, cam: { from: [0, 0, 0.04], to: [0, 0, 0.16] },
  build(S) { S.layer(LETTER(220, 160, 620, 760, -6, 4) + LETTER(1080, 180, 620, 760, 5, 9), 0.4);
    S.layer(`<defs>${tint("tR2", 1.2, .7, .7, .8)}</defs>`, 0);
    S.layer(part("bro2", 1460, 1080, img("bro_34", 1460, 1160, 900, { filter: "tC" })), 0.75);
    S.layer(part("crim2", 470, 1080, img("crim_34", 470, 1160, 820, { filter: "tR2" })), 0.75); S.q("crim2").style.opacity = "0";
    const tb = D.W("s18", 15); S.D.key(S.q("crim2"), "opacity", tb, 0, 0); S.D.key(S.q("crim2"), "opacity", tb, 1, 0.6, "power2.out");
    S.layer(part("bro-l", 470, 150, text("HIS BROTHER", 470, 170, 54, PAL.red, { ls: 14 })), 0); popIn(S, "bro-l", tb);
    S.layer(`<defs>${tint("tC", .8, .9, 1.1, .9)}</defs>`, 0); S.layer(vign(.9), 1); } });

/* 27. outro: to be continued */
D.shot({ id: "outro", a: ["s19", 0], b: "end", fade: [0.8, 1.6], bg: { layers: [{ depth: 0, svg: BG("#030304") }] },
  build(S) { S.layer(glow(960, 470, 900, 360, "#2a3446", .3), 0);
    const t1 = typed(S, "o1", "CASE FILE 00_1", 960, 470, 70, PAL.paper, S.t0 + 0.2, 14, { ls: 16 });
    typed(S, "o2", "TO BE CONTINUED...", 960, 590, 50, "#f2ece0", t1 + 0.4, 14, { ls: 12, w: 600 });
    stamp(S, "st-open", "CASE OPEN", 960, 760, S.t0 + 2.6, -6, 84); S.layer(vign(.9), 1); } });

softCuts();
