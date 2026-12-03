/* DARK FILES - Case File 001: The Unabomber (full episode).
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

/* =========================== FULL EPISODE: extra helpers =========================== */
/* NFP builds the episode in chapters that share this file: a shot whose sentences are not in this chapter is skipped */
const HAS = new Set(D.DATA.sentences.map((s) => s.id));
const _shotAll = D.shot;
D.shot = (o) => { const ids = [o.a, o.b].filter(Array.isArray).map((x) => x[0]); return ids.every((i) => HAS.has(i)) ? _shotAll(o) : null; };

/* the director's Google Flow environments (F3-F16), full bleed with room for the camera */
function FLOWBG(k, o) { o = o || {}; const c = CAST[k];
  if (o.exact) return `<image href="${c.src}" x="0" y="0" width="1920" height="1080" preserveAspectRatio="xMidYMid slice"/>`;   // same mapping as the approved office test
  const w = o.w || 2040, h = w * c.h / c.w;
  return `<image href="${c.src}" x="${960 - w / 2 + (o.dx || 0)}" y="${540 - h / 2 + (o.dy || 0)}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"${o.filter ? ` filter="url(#${o.filter})"` : ""}/>`; }
/* a calm grade on top of a Flow picture so it sits with the drawn scenes */
const GRADE = (a) => `${rect(-300, -300, 2520, 1680, "#06090f", a === undefined ? .18 : a)}`;
/* small honest tag on every reconstructed moment */
function RECON(S) { S.layer(`<g opacity=".78"><circle cx="70" cy="62" r="7" fill="${PAL.red}"/>${text("RECONSTRUCTION", 88, 70, 22, "#cfc7b9", { anchor: "start", ls: 6, w: 700 })}</g>`, 0); }
/* place / date line at the top, fades in on a word */
function DATELINE(S, name, str, t, y) { y = y || 120;
  S.layer(part(name, 960, y, `<rect x="${960 - str.length * 15 - 40}" y="${y - 44}" width="${str.length * 30 + 80}" height="64" fill="#050608" opacity=".78"/>${text(str, 960, y, 34, PAL.paper, { ls: 8, w: 700 })}`), 0);
  popIn(S, name, t, 1.04); }
/* floating dust in the light */
function DUST(S, name, n, seed, t0, t1, op) { let s = seed || 5; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280); let m = "";
  for (let i = 0; i < n; i++) m += `<circle cx="${r() * 2000 - 40}" cy="${r() * 1100 - 10}" r="${1 + r() * 2.4}" fill="#f3dcb8" opacity="${(op || .5) * (.3 + r() * .7)}"/>`;
  S.layer(`<g data-p="${name}">${m}</g>`, 1.05); drift(S, name, t0, t1, 40, -60); }
/* a name card on black for a victim: calm, no image */
function NAMECARD(S, name, who, where) {
  S.layer(`${rect(-300, -300, 2520, 1680, "#020202")}${glow(960, 540, 560, 300, PAL.amber, .1)}`, 0);
  S.layer(part("nc1", 960, 520, text(who, 960, 530, 92, "#f1ece2", { ls: 12 })), 0); popIn(S, "nc1", S.t0 + 0.35, 1.02);
  S.layer(part("nc2", 960, 640, `<line x1="760" y1="585" x2="1160" y2="585" stroke="#7a1a1e" stroke-width="3"/>${text(where, 960, 650, 34, "#b9b2a6", { ls: 8, w: 700 })}`), 0); popIn(S, "nc2", S.t0 + 0.8, 1.0); }

/* ---------- the detective and the brother: cutout rigs from the director's F1 / F2 part sheets ----------
   joints at the real shoulder edge; upper arm drawn over the body like a sleeve; forearm keyed separately (elbow);
   parts: N-body, N-head, N-aL / N-aR (upper arms), N-aLc / N-aRc (the forearm's copy of the upper arm), N-aLf / N-aRf (forearms) */
const R2 = {"det": {"head": {"w": 86, "h": 145}, "torso": {"w": 210, "h": 408, "neck": [108.5, 6], "shL": [22.0, 52.0], "shR": [188.0, 52.0], "hipL": [69.3, 224.4], "hipR": [140.7, 224.4]}, "uarm_l": {"w": 64, "h": 159, "top": [27.0, 10.8], "bot": [29.5, 133.4], "ang": -27.6}, "uarm_r": {"w": 68, "h": 157, "top": [35.5, 12.2], "bot": [35.5, 131.4], "ang": 27.1}, "farm_l": {"w": 62, "h": 203, "top": [34.5, 22.0], "bot": [34.5, 189.0], "ang": -19.2}, "farm_r": {"w": 62, "h": 203, "top": [27.5, 22.0], "bot": [27.5, 189.0], "ang": -19.2}, "thigh_l": {"w": 101, "h": 208, "top": [42.5, 33.8], "bot": [46.5, 185.0], "ang": -29.4}, "thigh_r": {"w": 103, "h": 219, "top": [59.5, 32.8], "bot": [56.0, 196.5], "ang": 34.6}, "shin_l": {"w": 99, "h": 215, "top": [51.0, 30.6], "bot": [40.5, 178.6], "ang": -7.3}, "shin_r": {"w": 113, "h": 224, "top": [55.0, 32.4], "bot": [65.0, 182.6], "ang": 11.8}}, "bro": {"head": {"w": 89, "h": 145}, "torso": {"w": 186, "h": 304, "neck": [91.5, 6], "shL": [7.0, 52.0], "shR": [178.0, 52.0], "hipL": [50.22, 282.72], "hipR": [135.78, 282.72]}, "uarm_l": {"w": 67, "h": 160, "top": [32.5, 11.2], "bot": [32.0, 133.9], "ang": -26.1}, "uarm_r": {"w": 68, "h": 158, "top": [36.0, 11.7], "bot": [34.0, 131.9], "ang": 27.9}, "farm_l": {"w": 65, "h": 203, "top": [32.5, 25.6], "bot": [33.5, 189.0], "ang": -20.6}, "farm_r": {"w": 65, "h": 203, "top": [32.5, 25.6], "bot": [31.5, 189.0], "ang": -20.6}, "thigh_l": {"w": 101, "h": 207, "top": [42.0, 34.2], "bot": [46.0, 183.6], "ang": -29.4}, "thigh_r": {"w": 104, "h": 219, "top": [59.5, 32.8], "bot": [56.0, 197.4], "ang": 34.6}, "shin_l": {"w": 99, "h": 215, "top": [51.0, 30.6], "bot": [40.0, 179.0], "ang": -7.3}, "shin_r": {"w": 114, "h": 224, "top": [56.0, 32.4], "bot": [65.0, 181.7], "ang": 11.9}}};
function rig2SVG(N, who, x, y, sc, flip, noLegs) {
  const R = R2[who], t = R.torso;
  const im = (k, dx, dy) => { const c = CAST["r2" + who + "_" + k]; return `<image href="${c.src}" x="${dx}" y="${dy}" width="${c.w}" height="${c.h}"/>`; };
  const up = (u, at, id) => { const U = R[u]; return `<g transform="translate(${at[0]} ${at[1]})"><g data-p="${N}-${id}">${im(u, -U.top[0], -U.top[1])}</g></g>`; };
  const lo = (u, l, at, id) => { const U = R[u], L = R[l];
    return `<g transform="translate(${at[0]} ${at[1]})"><g data-p="${N}-${id}c"><g transform="translate(${U.bot[0] - U.top[0]} ${U.bot[1] - U.top[1]})"><g data-p="${N}-${id}f">${im(l, -L.top[0], -L.top[1])}</g></g></g></g>`; };
  const leg = (u, l, at) => { const U = R[u], L = R[l];
    return `<g transform="translate(${at[0]} ${at[1]})"><g transform="translate(${U.bot[0] - U.top[0]} ${U.bot[1] - U.top[1]})">${im(l, -L.top[0], -L.top[1])}</g>${im(u, -U.top[0], -U.top[1])}</g>`; };
  const H = R.head, hx = t.neck[0], hy = t.neck[1] + (who === "det" ? 34 : 44);
  return `<g transform="translate(${x} ${y}) scale(${flip ? -sc : sc} ${sc}) translate(${-t.w / 2} 0)">${noLegs ? "" : leg("thigh_l", "shin_l", t.hipL) + leg("thigh_r", "shin_r", t.hipR)}
    <g transform="translate(${t.w / 2} ${t.h})"><g data-p="${N}-body"><g transform="translate(${-t.w / 2} ${-t.h})">${im("torso", 0, 0)}
    ${up("uarm_l", t.shL, "aL")}${up("uarm_r", t.shR, "aR")}${lo("uarm_l", "farm_l", t.shL, "aL")}${lo("uarm_r", "farm_r", t.shR, "aR")}
    <g transform="translate(${hx} ${hy})"><g data-p="${N}-head">${im("head", -H.w / 2, -H.h)}</g></g></g></g></g></g>`; }
/* forearms only (to draw the hands over something held in front of the body) - same rig, same keys mirrored by r2pose */
function rig2Hands(N, who, x, y, sc, flip) {
  const R = R2[who], t = R.torso;
  const im = (k, dx, dy) => { const c = CAST["r2" + who + "_" + k]; return `<image href="${c.src}" x="${dx}" y="${dy}" width="${c.w}" height="${c.h}"/>`; };
  const lo = (u, l, at, id) => { const U = R[u], L = R[l];
    return `<g transform="translate(${at[0]} ${at[1]})"><g data-p="${N}h-${id}c"><g transform="translate(${U.bot[0] - U.top[0]} ${U.bot[1] - U.top[1]})"><g data-p="${N}h-${id}f">${im(l, -L.top[0], -L.top[1])}</g></g></g></g>`; };
  return `<g transform="translate(${x} ${y}) scale(${flip ? -sc : sc} ${sc}) translate(${-t.w / 2} 0)"><g transform="translate(${t.w / 2} ${t.h})"><g data-p="${N}h-body"><g transform="translate(${-t.w / 2} ${-t.h})">
    ${lo("uarm_l", "farm_l", t.shL, "aL")}${lo("uarm_r", "farm_r", t.shR, "aR")}</g></g></g></g>`; }
const POSE = { table: { aL: [18, -92, .42], aR: [-18, 92, .42], head: 4 }, rest: { aL: [13, -24, 1], aR: [-13, 24, 1], head: 0 }, point: { aL: [13, -24, 1], aR: [-84, -6, 1], head: -4 },
  hold: { aL: [22, -100, .36], aR: [-22, 100, .36], head: 6 }, read: { aL: [16, -66, .62], aR: [-16, 66, .62], head: 5 },
  low: { aL: [9, -10, 1], aR: [-9, 10, 1], head: 8 } };
function r2pose(S, N, t, p, dur, ease, hands) { p = typeof p === "string" ? POSE[p] : p; dur = dur || 0; ease = ease || "sine.inOut";
  const k = (n, prop, v) => S.D.key(S.q(N + "-" + n), prop, t, v, dur, ease);
  const kh = (n, prop, v) => { if (hands) S.D.key(S.q(N + "h-" + n), prop, t, v, dur, ease); };
  ["aL", "aR"].forEach((s) => { if (!p[s]) return; k(s, "--r", p[s][0]); k(s + "c", "--r", p[s][0]); k(s + "f", "--r", p[s][1]); k(s + "f", "--sy", p[s][2]);
    kh(s + "c", "--r", p[s][0]); kh(s + "f", "--r", p[s][1]); kh(s + "f", "--sy", p[s][2]); });
  if (p.head !== undefined) k("head", "--r", p.head); }
/* breathing: the body tilts a hair */
function r2breath(S, N, t0, t1, hands) { for (let t = t0 + 0.2, d = 1; t < t1 - 1.4; t += 1.6, d = -d) { S.D.key(S.q(N + "-body"), "--r", t, 0.5 * d, 1.6, "sine.inOut"); if (hands) S.D.key(S.q(N + "h-body"), "--r", t, 0.5 * d, 1.6, "sine.inOut"); } }
/* a brown case folder (closed -> open) drawn in front of a rig, position in screen space */
function FOLDER(name, x, y, w, h) { return `<g data-p="${name}"><rect x="${x - w}" y="${y}" width="${w}" height="${h}" fill="#b8955a" stroke="#1a1208" stroke-width="3"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#c4a066" stroke="#1a1208" stroke-width="3"/><rect x="${x + 7}" y="${y + 6}" width="${w - 16}" height="${h - 12}" fill="#e6dfcf" stroke="#2a2a2a" stroke-width="1.5"/>
  ${[0, 1, 2, 3, 4].map((i) => `<path d="M${x + 14} ${y + 16 + i * h * .13}h${w - 32}" stroke="#555a70" stroke-width="2.4"/>`).join("")}
  <rect x="${x - w + 10}" y="${y + 10}" width="${w * .5}" height="${h * .55}" fill="#2a2a2a" opacity=".55"/></g>`; }

/* the 16 drawn scenes approved on the contact sheet (static SVG, own helpers kept private) */
const SC = (() => {
const P={ink:"#050608",navy:"#0d1522",steel:"#1b2636",amber:"#e3a54e",red:"#c0262d",paper:"#d8ccb0",cold:"#9fb6d4"},INK="#000",RIM="#3b4656";
let U=0;const uid=p=>p+(++U);
const rect=(x,y,w,h,f,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const T=(t,x,y,s,f,o={})=>`<text x="${x}" y="${y}" font-family="${o.font||'Inter'}" font-weight="${o.w||800}" font-size="${s}" fill="${f}" text-anchor="${o.a||'middle'}" letter-spacing="${o.ls||0}" ${o.tr?`transform="${o.tr}"`:''} ${o.op?`opacity="${o.op}"`:''}>${t}</text>`;
const glow=(x,y,rx,ry,c,a)=>{const i=uid('g');return `<defs><radialGradient id="${i}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${i})"/>`};
const vign=a=>{const i=uid('v');return `<defs><radialGradient id="${i}" r=".75"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${a||.85}"/></radialGradient></defs>${rect(0,0,1920,1080,`url(#${i})`)}`};
const bg=(c1,c2)=>{const i=uid('b');return `<defs><linearGradient id="${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>${rect(0,0,1920,1080,`url(#${i})`)}`};
const stamp=(t,x,y,r,s,c)=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect x="${-t.length*s*.36-24}" y="${-s*.75}" width="${t.length*s*.72+48}" height="${s*1.5}" fill="none" stroke="${c||'#a3191f'}" stroke-width="${s*.12}"/>${T(t,0,s*.36,s,c||'#a3191f',{ls:s*.12})}</g>`;
const shadow=(x,y,s,pose)=>{ // round head, arms, legs; black with faint rim
 const L=(x1,y1,x2,y2,w)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${RIM}" stroke-width="${w+4}" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="${w}" stroke-linecap="round"/>`;
 const a=pose==='point'?L(18,-150,120,-210,22):L(18,-150,40,-40,22);
 return `<g transform="translate(${x} ${y}) scale(${s})">${L(-14,-70,-30,0,26)}${L(14,-70,34,0,26)}${L(-18,-150,-40,-40,22)}${a}<rect x="-40" y="-190" width="80" height="130" rx="34" fill="${INK}" stroke="${RIM}" stroke-width="2"/><circle cx="0" cy="-228" r="38" fill="${INK}" stroke="${RIM}" stroke-width="2"/></g>`};
const desk=y=>`${rect(0,y,1920,1080-y,'#120d0a')}<line x1="0" y1="${y}" x2="1920" y2="${y}" stroke="#2a1d14" stroke-width="6"/>`;
const lamp=(x,y)=>`<path d="M${x-70} ${y}l35 -70h70l35 70z" fill="#1c1a17" stroke="#000" stroke-width="4"/>${glow(x,y+180,420,260,P.amber,.45)}`;
const map=(x,y,w,h,dots)=>`<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="10" fill="#0b1018" stroke="#25303f" stroke-width="3"/><path d="M${w*.08} ${h*.35}C${w*.3} ${h*.2},${w*.6} ${h*.25},${w*.92} ${h*.3}L${w*.88} ${h*.75}C${w*.6} ${h*.85},${w*.3} ${h*.8},${w*.1} ${h*.7}Z" fill="#141c28" stroke="#2c3a4e" stroke-width="2"/>${dots.map(([dx,dy,n,lab])=>`<circle cx="${dx*w}" cy="${dy*h}" r="10" fill="${P.red}"/>${glow(dx*w,dy*h,40,40,P.red,.5)}${T(n,dx*w,dy*h-20,24,'#fff')}${lab?T(lab,dx*w,dy*h+38,20,'#aab4c2',{w:700}):''}`).join('')}</g>`;
const card=(x,y,w,h,r,lines,fill)=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" fill="${fill||P.paper}" stroke="#000" stroke-width="4"/>${lines||''}</g>`;
const rule=(x,y,w)=>`<line x1="${x}" y1="${y}" x2="${x+w}" y2="${y}" stroke="#6e5a40" stroke-width="3"/>`;
const S={
gift:()=>`${bg('#16100c','#050403')}${lamp(1300,180)}${desk(700)}
 <g transform="translate(860 470)"><rect x="-200" y="0" width="400" height="240" fill="#7b1d22" stroke="#000" stroke-width="5"/><rect x="-30" y="0" width="60" height="240" fill="#d8b04a" stroke="#000" stroke-width="3"/><rect x="-200" y="95" width="400" height="50" fill="#d8b04a" stroke="#000" stroke-width="3"/><path d="M0 0c-70 -90 -150 -40 -70 0zM0 0c70 -90 150 -40 70 0z" fill="#d8b04a" stroke="#000" stroke-width="4"/></g>
 ${map(1300,520,560,340,[[.48,.62,'1','Chicago'],[.74,.32,'2','Evanston']])}${T('MAY 9, 1979',1580,940,34,P.paper,{ls:6})}${vign(.8)}`,
book:()=>`${bg('#13100d','#040303')}${lamp(560,160)}${desk(660)}
 <g transform="translate(960 620)"><path d="M-430 0l40 -40h390v40zM430 0l-40 -40h-390v40z" fill="#3a2c20" stroke="#000" stroke-width="5"/><path d="M-390 -40h780l-20 -230h-740z" fill="#e6dcc4" stroke="#000" stroke-width="5"/><line x1="0" y1="-270" x2="0" y2="-40" stroke="#000" stroke-width="5"/>
 <rect x="-300" y="-230" width="600" height="160" fill="#1a1410" stroke="#000" stroke-width="4"/><rect x="-250" y="-190" width="330" height="56" rx="10" fill="#5c656e" stroke="#000" stroke-width="4"/><rect x="110" y="-200" width="70" height="90" fill="#b8892e" stroke="#000" stroke-width="4"/><path d="M80 -160c30 -40 60 20 100 -10" stroke="${P.red}" stroke-width="6" fill="none"/></g>
 ${T('JUNE 10, 1980 · NEAR CHICAGO',960,900,36,P.paper,{ls:8})}${vign(.85)}`,
walk:()=>`${bg('#0b1220','#030405')}<g opacity=".9">${[...Array(14)].map((_,i)=>`<rect x="${1120+i*58}" y="${520-((i*37)%140)}" width="44" height="${560}" fill="#0e1622"/>${[...Array(6)].map((_,j)=>((i+j)%3?`<rect x="${1130+i*58}" y="${560-((i*37)%140)+j*60}" width="10" height="16" fill="${P.amber}" opacity=".7"/>`:'')).join('')}`).join('')}</g>${glow(1500,600,600,300,P.amber,.18)}
 ${[...Array(9)].map((_,i)=>`<path d="M${60+i*120} 1080l${60} -${520+(i%3)*90}l60 ${520+(i%3)*90}z" fill="#04070a" stroke="#101a24" stroke-width="2"/>`).join('')}${rect(0,900,1920,180,'#05070a')}
 <image href="${CAST.crim_side.src}" x="760" y="420" width="180" height="536" transform="translate(1700 0) scale(-1 1)"/>${T('1969 · HE WALKS AWAY',960,150,40,P.cold,{ls:10})}${vign(.85)}`,
targets:()=>`${bg('#2a1f17','#120c08')}${[...Array(40)].map((_,i)=>`<circle cx="${(i*197)%1920}" cy="${(i*131)%1080}" r="3" fill="#000" opacity=".3"/>`).join('')}
 ${[[480,330,'UNIVERSITIES','M-60 30h120M-50 30v-50h100v50M-60 -20l60 -40 60 40z'],[1440,330,'AIRLINES','M-80 0h160M-10 -10l-30 -50h20l40 50M-10 10l-30 50h20l40 -50'],[480,760,'BUSINESSES','M-60 50v-110h120v110M-40 -40h20v20h-20zM20 -40h20v20h-20zM-40 10h20v20h-20zM20 10h20v20h-20z'],[1440,760,'HOMES','M-60 50v-60l60 -50 60 50v60zM-15 50v-40h30v40']].map(([x,y,l,d])=>card(x,y,420,300,(x+y)%7-3,`<path d="${d}" transform="translate(0 -30) scale(1.4)" stroke="#2a1e10" stroke-width="7" fill="none"/>${T(l,0,110,34,'#2a1e10',{ls:4})}`)).join('')}
 <path d="M480 330L1440 330L1440 760L480 760Z M480 330L1440 760M1440 330L480 760" stroke="${P.red}" stroke-width="4" fill="none" opacity=".85"/>${[[480,330],[1440,330],[480,760],[1440,760]].map(([x,y])=>`<circle cx="${x}" cy="${y-150}" r="12" fill="${P.red}" stroke="#000" stroke-width="3"/>`).join('')}${vign(.7)}`,
library:()=>`${bg('#0d0b0a','#030303')}${[...Array(5)].map((_,i)=>`<g transform="translate(${140+i*360} 140)"><rect width="300" height="800" fill="#17110d" stroke="#000" stroke-width="5"/>${[...Array(8)].map((_,j)=>`${rect(10,40+j*95,280,8,'#2b2016')}${[...Array(11)].map((_,k)=>rect(16+k*25,(j*95)-28+40,18,66-(k*7+j*3)%22,['#4a2c22','#2c3a30','#3a3428','#5a4632'][(i+j+k)%4]))}`).join('')}</g>`).join('')}
 ${glow(960,420,520,360,P.amber,.32)}${[...Array(9)].map((_,i)=>card(700+i*70,300+(i%3)*120,180,110,-20+i*6,`${rule(-70,-20,140)}${rule(-70,10,110)}${rule(-70,38,125)}`,'#e8dfc8')).join('')}${T('TARGETS PICKED AT RANDOM',960,1000,40,P.paper,{ls:8})}${vign(.85)}`,
evidence:()=>`${bg('#0a0b0d','#020202')}${glow(960,300,500,300,P.cold,.18)}<g transform="translate(960 380) rotate(-8)"><path d="M-220 -200h440v360h-440z" fill="rgba(200,210,220,.18)" stroke="#9aa6b2" stroke-width="5"/>${rect(-220,-200,440,50,'#c0262d')}${T('EVIDENCE',0,-163,34,'#fff',{ls:8})}${T('BOEING · AUBURN WA · 1985',0,-90,28,'#cfd6dd',{w:700})}</g>
 ${[...Array(26)].map((_,i)=>`<rect x="${880+((i*53)%180)}" y="${600+i*17}" width="${10+(i%4)*8}" height="${6+(i%3)*6}" fill="#7c8690" opacity="${1-i/30}" transform="rotate(${i*23} ${900+((i*53)%180)} ${600+i*17})"/>`).join('')}${T('MOST OF THE EVIDENCE IS LOST',960,1010,38,P.paper,{ls:6})}${vign(.85)}`,
window:()=>`${bg('#0e1420','#05070a')}<rect x="1080" y="200" width="620" height="420" fill="#1b1a14" stroke="#000" stroke-width="8"/><rect x="1100" y="220" width="580" height="380" fill="#e6c27a" opacity=".85"/>${T('COMPUTERS',1390,300,54,'#4a3010',{ls:10})}${glow(1390,620,700,360,P.amber,.28)}
 ${shadow(1600,600,1.1,'')}${rect(0,760,1920,320,'#07090c')}<line x1="0" y1="760" x2="1920" y2="760" stroke="#1c2530" stroke-width="4"/>${[...Array(5)].map((_,i)=>`<line x1="${200+i*300}" y1="860" x2="${260+i*300}" y2="1060" stroke="#d8d0b0" stroke-width="5" opacity=".35"/>`).join('')}
 ${shadow(560,960,1.35,'')}<rect x="640" y="900" width="90" height="60" fill="${INK}" stroke="${RIM}" stroke-width="2"/>${T('SALT LAKE CITY · FEBRUARY 1987',960,120,40,P.cold,{ls:8})}${vign(.8)}`,
calendar:()=>`${bg('#0c0b0a','#020202')}${glow(960,520,700,420,P.amber,.14)}${[1987,1988,1989,1990,1991,1992,1993].map((y,i)=>card(960+(i-3)*34,560+(i-3)*-14,620,460,(i-3)*5,`${rect(-310,-230,620,90,i===6?P.red:'#3a2a1c')}${T(y,0,-165,62,'#f1ece2',{ls:6})}${[...Array(5)].map((_,r)=>[...Array(7)].map((_,c)=>rect(-280+c*80,-110+r*66,62,50,'none','stroke="#6e5a40" stroke-width="2"')).join('')).join('')}`,'#e3d8bf')).join('')}${T('SIX YEARS OF SILENCE',960,1010,44,P.paper,{ls:10})}${vign(.85)}`,
postmark:()=>`${bg('#101114','#040405')}${card(700,520,860,520,-4,`${rule(-200,40,420)}${rule(-200,90,360)}${rule(-200,140,400)}${T('Prof. — — —',-120,-30,60,'#2a1e10',{font:'Caveat',w:700})}<g transform="translate(250 -150) rotate(-14)"><circle r="120" fill="none" stroke="#1b2a5a" stroke-width="8"/><circle r="92" fill="none" stroke="#1b2a5a" stroke-width="4"/>${T('SAN FRANCISCO',0,-16,22,'#1b2a5a',{ls:1})}${T('CA · 1993',0,26,28,'#1b2a5a',{ls:2})}</g>${[0,1,2,3,4].map(i=>`<path d="M${120+i*40} -${150} q 40 -24 80 0 t 80 0" stroke="#1b2a5a" stroke-width="5" fill="none" transform="translate(240 0)"/>`).join('')}`,'#d9c69d')}
 ${map(1240,240,600,400,[[.14,.5,'','BAY AREA']])}<circle cx="${1240+84}" cy="${240+200}" r="80" fill="none" stroke="${P.red}" stroke-width="6" stroke-dasharray="14 10"/>${T('EVERY PACKAGE, FROM 1993 ON',1540,760,34,P.paper,{ls:4})}${vign(.8)}`,
mastheads:()=>`${bg('#0f0e0d','#030303')}${card(620,520,700,820,-5,`${T('THE WASHINGTON POST',0,-330,44,'#111',{font:'serif',w:700})}${rule(-320,-300,640)}${[...Array(14)].map((_,i)=>rule(-320,-240+i*36,i%4?640:300)).join('')}`,'#e8e2d2')}${card(1300,540,700,820,4,`${T('THE NEW YORK TIMES',0,-330,44,'#111',{font:'serif',w:700})}${rule(-320,-300,640)}${[...Array(14)].map((_,i)=>rule(-320,-240+i*36,i%3?640:280)).join('')}`,'#e5dfcd')}
 ${stamp('AUG 2, 1995',960,560,-10,86)}${T('3,000 WORDS OF EXCERPTS',960,1020,40,P.paper,{ls:6})}${vign(.75)}`,
tips:()=>`${bg('#14100c','#050404')}${[...Array(8)].map((_,r)=>[...Array(12)].map((_,c)=>{const on=r===4&&c===7;return card(110+c*155,90+r*120,130,92,((r*7+c*5)%9)-4,`${rule(-50,-18,100)}${rule(-50,6,80)}${rule(-50,28,90)}`,on?'#f2e7c9':'#a89a7c')}).join('')).join('')}${glow(1195,570,260,190,P.red,.55)}<rect x="1120" y="520" width="150" height="104" fill="none" stroke="${P.red}" stroke-width="6" transform="rotate(-3 1195 572)"/>${T('THOUSANDS SUGGEST SUSPECTS',960,1040,40,'#f1ece2',{ls:6})}${vign(.8)}`,
money:()=>`${bg('#0f0d0b','#030303')}${[['1994','$1,000',560],['1995','$2,000',1360]].map(([y,a,x])=>card(x,420,560,260,x<900?-4:3,`${rect(-280,-130,560,56,'#2c4a3a')}${T('MONEY ORDER',0,-90,32,'#e8f0e8',{ls:8})}${T(a,0,10,76,'#1c2a20')}${T(y,0,90,40,'#3a2a1c',{ls:6})}`,'#d9e2cf')).join('')}
 <line x1="160" y1="840" x2="1760" y2="840" stroke="#5a4a3a" stroke-width="4"/>${[['DEC 1994',760],['APR 1995',1560]].map(([l,x])=>`<circle cx="${x}" cy="840" r="14" fill="${P.red}"/>${T(l,x,900,32,P.paper,{ls:4})}`).join('')}<path d="M560 560L760 820M1360 560L1560 820" stroke="${P.red}" stroke-width="5" stroke-dasharray="16 10" fill="none"/>${T('ABOUT TWO MONTHS BEFORE',960,1010,36,'#bfb6a6',{ls:6})}${vign(.8)}`,
same:()=>`${bg('#100e0c','#030303')}${card(760,520,620,760,-6,`${[...Array(16)].map((_,i)=>`<path d="M-250 ${-300+i*38}q 60 -10 120 0 t 120 0 t 120 0 t 120 0" stroke="#3a3a6a" stroke-width="3" fill="none"/>`).join('')}`,'#ece4d2')}${card(1160,560,640,780,5,`${T('INDUSTRIAL SOCIETY',0,-320,30,'#111',{ls:2})}${T('AND ITS FUTURE',0,-280,30,'#111',{ls:2})}${[...Array(15)].map((_,i)=>rule(-280,-230+i*36,i%5?560:380)).join('')}`,'#f0ebdd')}
 <path d="M640 300h260M640 452h220M1000 360h300M1000 504h260" stroke="${P.red}" stroke-width="12" opacity=".45"/>${stamp('SAME AUTHOR',960,880,-7,96)}${vign(.75)}`,
namecard:()=>`${rect(0,0,1920,1080,'#020202')}${glow(960,540,520,300,P.amber,.12)}${T('HUGH SCRUTTON',960,520,96,'#f1ece2',{ls:12})}<line x1="760" y1="580" x2="1160" y2="580" stroke="#7a1a1e" stroke-width="3"/>${T('SACRAMENTO · DECEMBER 1985',960,650,36,'#b9b2a6',{w:700,ls:8})}`,
names:()=>`${rect(0,0,1920,1080,'#020202')}${glow(960,560,700,380,P.amber,.1)}${[['HUGH SCRUTTON',380],['THOMAS MOSSER',540],['GILBERT MURRAY',700]].map(([n,y])=>T(n,960,y,84,'#f1ece2',{ls:12})).join('')}${T('WE REMEMBER',960,220,34,'#b9b2a6',{w:700,ls:14})}${T('and everyone injured by these bombs',960,880,36,'#8d867b',{w:400})}`,
engrave:()=>`${bg('#0d0f12','#030304')}${glow(960,480,620,360,P.cold,.18)}<g transform="translate(960 520)"><rect x="-520" y="-150" width="1040" height="300" rx="150" fill="#59626b" stroke="#000" stroke-width="8"/><rect x="-520" y="-150" width="1040" height="80" rx="40" fill="#7b858f" opacity=".6"/>${T('FC',0,60,190,'#2a3036',{ls:30})}${T('FC',4,64,190,'#9aa4ae',{ls:30,op:.35})}</g>${T('HIS SIGNATURE, ENGRAVED IN METAL',960,900,40,P.paper,{ls:8})}${vign(.85)}`};

  return S; })();
/* the scenes lifted so their own captions sit above the subtitle band (two subtitle lines reach up to y ~900) */
const LIFT = { book: 150, gift: 150, library: 170, evidence: 170, mastheads: 170, tips: 170, money: 170, same: 170, names: 120 };
const SCN = new Proxy({}, { get: (_, k) => () => `${BG("#030304")}<g transform="translate(0 ${-(LIFT[k] || 70)})">${SC[k]()}</g>` });

/* ---------- agents: clean silhouettes (hat, long coat, arms from the shoulders), same part names as shadowSVG,
   so shadowWalk / shadowPoint / shadowRecoil drive them; profile view, dir = 1 walks right, -1 walks left ---------- */
const AG_INK = "#050608";
/* one rim around the whole figure (not around every part): dilated alpha, cold light, under the black shape */
const AG_FILTER = `<filter id="agRim" x="-20%" y="-10%" width="140%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="2.6" result="d"/><feFlood flood-color="#8fa2bd" flood-opacity=".55"/><feComposite in2="d" operator="in" result="r"/><feMerge><feMergeNode in="r"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
function agentSVG(N, x, y, s, dir, hat) {
  const f = `fill="${AG_INK}"`;
  const leg = (id) => `<g data-p="${N}-${id}"><path d="M-17 -8h34l-4 100h-26z" ${f}/><g transform="translate(0 92)"><g data-p="${N}-${id}2"><path d="M-14 -6h27l-3 94h-21z" ${f}/><path d="M-15 82h24c16 0 27 7 29 16h-53z" ${f}/></g></g></g>`;
  const arm = (id) => `<g data-p="${N}-${id}"><path d="M-15 -8h30l-3 80h-24z" ${f}/><g transform="translate(0 70)"><g data-p="${N}-${id}2"><path d="M-12 -6h24l-2 66h-20z" ${f}/><ellipse cx="1" cy="66" rx="12" ry="14" ${f}/></g></g></g>`;
  const coat = `<path d="M-38 -170C-52 -150 -60 -60 -62 44L56 44C54 -60 48 -150 34 -170C20 -178 -24 -178 -38 -170Z" ${f}/><path d="M-10 -178L20 -182L30 -160L6 -150Z" ${f}/>`;
  const head = `<path d="M-8 -184h18v16h-18z" ${f}/><path d="M-22 -214C-22 -236 -8 -246 6 -246C22 -246 30 -232 30 -218L37 -206L30 -202C30 -188 18 -180 4 -180C-12 -180 -22 -192 -22 -214Z" ${f}/>
    ${hat === "hood" ? `<path d="M-34 -176C-44 -206 -36 -248 4 -252C40 -252 50 -222 44 -196L34 -200C34 -226 22 -238 4 -238C-16 -238 -24 -222 -22 -196L-14 -170Z" ${f}/>`
      : hat !== false ? `<path d="M-44 -232C-20 -238 30 -238 50 -230C46 -225 -38 -224 -44 -232Z" ${f}/><path d="M-22 -233C-22 -256 -12 -266 6 -266C26 -266 32 -256 30 -233Z" ${f}/>` : ""}`;
  return `<defs>${AG_FILTER}</defs><g data-p="${N}"><g transform="translate(${x} ${y}) scale(${dir * s} ${s})" filter="url(#agRim)"><g data-p="${N}-bob">
    <g transform="translate(-6 -150)">${arm("aB")}</g><g transform="translate(-8 0)">${leg("lB")}</g>${coat}<g transform="translate(8 0)">${leg("lF")}</g>${head}<g transform="translate(8 -150)">${arm("aF")}</g></g></g></g>`; }
/* a flashlight beam held in the front hand (drawn under the agent) */
const BEAM = (x, y, dir, len) => cone(x, y, 160, len || 520, "#f4f1d0", .16).replace(/<path d="M/, `<path transform="rotate(${-90 * dir} ${x} ${y})" d="M`);

/* ---------- the kitchen (F13): the table in front, the chair behind it (screen coordinates, F13 drawn "exact") ---------- */
const KT = { chairX: 1200, edge: 700 };
function kitchenFront(id) { return `<defs><clipPath id="${id}"><polygon points="586,696 1580,696 1700,985 1700,1080 228,1080 228,985"/><rect x="958" y="652" width="122" height="60"/><rect x="1126" y="664" width="134" height="50"/></clipPath></defs><g clip-path="url(#${id})">${FLOWBG("f13", { exact: 1 })}</g>`; }
/* Linda: only seen from behind, a quiet silhouette in the foreground (head, hair, shoulders), rim-lit by the lamp */
const LINDA = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-260 330C-250 205 -175 150 -80 136L-44 84H44L80 136C175 150 250 205 260 330Z" fill="#050506"/>
  <path d="M-124 128C-140 70 -142 -10 -128 -70C-114 -142 -64 -186 2 -186C70 -186 118 -142 130 -70C142 -10 140 70 122 128C104 142 74 146 52 140L40 96H-40L-54 140C-76 146 -106 142 -124 128Z" fill="#0a0806"/>
  <path d="M-124 128C-140 70 -142 -10 -128 -70C-114 -142 -64 -186 2 -186C70 -186 118 -142 130 -70C142 -10 140 70 122 128" fill="none" stroke="#e8b56c" stroke-width="5" opacity=".75"/>
  ${[[-96, -120, -112, 40], [-60, -160, -82, 60], [-20, -176, -36, 80], [24, -176, 30, 80], [62, -160, 80, 60], [98, -120, 110, 40]].map(([x1, y1, x2, y2]) =>
    `<path d="M${x1} ${y1}C${(x1 + x2) / 2 - 6} ${(y1 + y2) / 2} ${x2} ${y2 - 40} ${x2} ${y2}" fill="none" stroke="#c9975a" stroke-width="2.2" opacity=".35"/>`).join("")}
  <path d="M-4 -184C-2 -150 0 -120 2 -96" fill="none" stroke="#000" stroke-width="3" opacity=".6"/>
  <path d="M-240 300C-228 210 -165 168 -82 152M240 300C228 210 165 168 82 152" fill="none" stroke="#e8b56c" stroke-width="4" opacity=".5"/></g>`;
/* the official 16:9 logo picture, full frame */
const LOGO169 = () => { const c = CAST.logo169; return `<image href="${c.src}" x="0" y="0" width="1920" height="1080" preserveAspectRatio="xMidYMid slice"/>`; };

/* =================================== SHOTS (full episode) ===================================
   Brand-kit slots (opening logo, chapter interludes, mid-roll card, closing logo, end card) are black shots here:
   the approved brand clips are laid over them at the same times (brand_plan.json, tools/brand_overlay.py). */
const BLACK = (id, a, b) => D.shot({ id, a, b, fade: [0, 0], bg: { layers: [{ depth: 0, svg: BG("#000") }] }, build() {} });
const W_ = W;

D.shot({ id: "intro", a: 0, b: ["s1", 0], fade: [0, 1.1], bg: { layers: [{ depth: 0, svg: BG("#030304") }] },
  build(S) {
    S.layer(glow(960, 470, 900, 360, "#2a3446", .35), 0);
    const t1 = typed(S, "t-brand", "DARK FILES", 960, 390, 120, "#e9e2d2", S.t0 + 0.3, 14, { ls: 26, w: 800 });
    S.layer(`<g transform="translate(560 0)"><g data-p="ul2"><g transform="translate(-560 0)">${rect(560, 425, 800, 4, PAL.red)}</g></g></g>`, 1);
    S.D.key(S.q("ul2"), "--sx", S.t0, 0, 0); S.D.key(S.q("ul2"), "--sx", t1, 1, 0.5, "power3.out");
    const t2 = typed(S, "t-case", "CASE FILE 001", 960, 530, 54, PAL.paper, t1 + 0.25, 20, { ls: 14, w: 700 });
    const t3 = typed(S, "t-name", "THE UNABOMBER", 960, 640, 76, "#f2ece0", t2 + 0.15, 18, { ls: 16, w: 800 });
    stamp(S, "st-class", "CLASSIFIED", 1360, 760, t3 + 0.35, -9, 58);
    S.layer(vign(.9), 1);
  } });

/* ---------------- COLD OPEN ---------------- */
/* 1. May 1978: the parcel under the lamp (F4) */
D.shot({ id: "lot", a: ["s1", 0], b: ["s2", 0], fade: [0.9, 0.4], cam: { from: [0, 30, 0.0], to: [0, 50, 0.16] },
  bg: { layers: [{ depth: 0.25, svg: FLOWBG("f04") }] },
  build(S) { S.layer(`<g data-p="lmp">${glow(1000, 150, 260, 180, "#f2e3c0", .35)}${cone(1000, 120, 600, 520, "#f2e3c0", .12)}</g>`, 0.25); flicker(S, "lmp", S.t0, S.t1, 4);
    S.layer(`<g data-p="mist">${glow(400, 640, 900, 180, "#9fb6d4", .14)}${glow(1600, 680, 800, 160, "#9fb6d4", .12)}</g>`, 0.5); drift(S, "mist", S.t0, S.t1, 160, 0);
    S.layer(`<g opacity=".5">${rain(70, 13, .35)}</g>`, 0.9);
    DATELINE(S, "dl1", "MAY 1978 · CHICAGO", D.W("s1", 0));
    S.layer(part("cnt", 1660, 830, `<rect x="1530" y="770" width="260" height="96" fill="#050608" opacity=".82"/>${text("1 / 16", 1660, 840, 58, PAL.red, { ls: 6 })}`), 0); popIn(S, "cnt", D.W("s1", 17), 1.3);
    S.layer(GRADE(.12) + vign(.88), 1); } });

/* 2. seventeen years of packages: the package, then the careful label */
D.shot({ id: "package", a: ["s2", 0], b: W_("s2", 9), bg: { layers: [{ depth: 0.2, svg: DESK(1180) }] }, cam: { from: [0, 0, 0.02], to: [40, 30, 0.14] },
  build(S) { S.layer(part("pkg", 980, 600, PACKAGE(980, 600, 1.25)), 0.6);
    S.layer(`<g data-p="lamp">${glow(1180, 330, 240, 120, PAL.amber, .45)}</g>`, 0.3); flicker(S, "lamp", S.t0, S.t1, 3);
    S.layer(part("yrs", 360, 200, text("1978 — 1995", 360, 215, 64, PAL.paper, { ls: 8 })), 0); popIn(S, "yrs", D.W("s2", 1));
    S.layer(vign(.9), 1); } });
D.shot({ id: "label", a: W_("s2", 9), b: ["s3", 0], bg: { layers: [{ depth: 0, svg: BG("#7a5634") }] }, cam: { from: [-30, 0, 0.06], to: [30, 0, 0.14] },
  build(S) { S.layer(`<g transform="rotate(-4 960 540)"><rect x="380" y="250" width="1160" height="560" fill="${PAL.paper}" stroke="#000" stroke-width="8"/>
      <text x="460" y="420" font-family="${HAND}" font-size="96" fill="#1c2633">Prof. —— ——</text><text x="460" y="540" font-family="${HAND}" font-size="80" fill="#1c2633">Department of ——</text>
      <text x="460" y="650" font-family="${HAND}" font-size="80" fill="#1c2633">—— University</text>${rect(380, 720, 1160, 8, "#1c2633", .4)}</g>`, 0.6);
    S.layer(part("nt", 960, 840, `<rect x="560" y="790" width="800" height="76" fill="#050608" opacity=".8"/>${text("ALMOST NOTHING LEFT BEHIND", 960, 842, 40, PAL.paper, { ls: 8 })}`), 0); popIn(S, "nt", D.W("s2", 11));
    S.layer(vign(.9), 1); } });

/* 3. Case File 001 - The Unabomber; then both sides */
D.shot({ id: "board", a: ["s3", 0], b: W_("s3", 7), bg: { layers: [{ depth: 0.25, svg: BOARD() }] }, cam: { from: [0, 0, 0.0], to: [0, -10, 0.2] },
  build(S) { S.layer(`<g data-p="str">${STRINGS}</g>`, 0.25); S.D.key(S.q("str"), "opacity", S.t0, 0, 0); S.D.key(S.q("str"), "opacity", S.t0 + 0.4, 1, 1.2, "power1.out");
    S.layer(part("hood", 960, 470, `<rect x="820" y="300" width="280" height="340" fill="#d6ccb6" stroke="#000" stroke-width="6"/>${HOODED(960, 470, .78)}${text("?", 960, 640, 60, PAL.red, { w: 800 })}`), 0.25);
    S.layer(part("cf1", 960, 80, text("CASE FILE 001", 960, 92, 40, PAL.cold, { ls: 14, w: 700 })), 0); popIn(S, "cf1", D.W("s3", 2));
    S.layer(part("una", 960, 540, `<rect x="420" y="480" width="1080" height="120" fill="#050608" opacity=".9"/>${text("THE UNABOMBER", 960, 565, 92, "#f2ece0", { ls: 18, w: 800 })}`), 0);
    const tn = D.W("s3", 6); popIn(S, "una", tn, 1.4); flash(S, tn, "#fff", 0.25);
    S.layer(vign(.9), 1); } });
D.shot({ id: "split", a: W_("s3", 7), b: ["s3", 1], bg: { layers: [{ depth: 0, svg: `${BG(PAL.ink)}${glow(480, 520, 600, 520, PAL.red, .4)}${glow(1440, 520, 600, 520, "#3d6ea8", .45)}` }] },
  build(S) { S.layer(`<defs>${tint("tR", 1.15, .72, .7, 1)}${tint("tB", .72, .86, 1.15, 1)}</defs>`, 0);
    S.layer(part("him", 480, 1080, img("crim_front", 480, 1110, 930, { filter: "tR" })), 0.7);
    S.layer(part("them", 1440, 1080, img("det_front", 1440, 1110, 930, { filter: "tB" })), 0.7);
    S.layer(`<g transform="translate(960 0)"><g data-p="div"><path d="M0 -40V1120" stroke="#e9e2d2" stroke-width="5"/></g></g>`, 1);
    S.D.key(S.q("div"), "--sy", S.t0, 0, 0); S.D.key(S.q("div"), "--sy", S.t0, 1, 0.45, "power3.out");
    S.layer(part("lh", 480, 140, text("HIM", 480, 165, 82, PAL.red, { ls: 22 })), 1); S.layer(part("lt", 1440, 140, text("THEM", 1440, 165, 82, PAL.cold, { ls: 22 })), 1);
    popIn(S, "lh", D.W("s3", 12)); popIn(S, "lt", D.W("s3", 19)); drift(S, "him", S.t0, S.t1, 30, 0, 1.04); drift(S, "them", S.t0, S.t1, -30, 0, 1.04);
    S.layer(vign(.85), 1); } });
BLACK("int1", ["s3", 1], ["s4", 0]);

/* ---------------- CHAPTER 1: THE PACKAGES ---------------- */
/* 4. the return address -> Northwestern at dusk (F5) */
D.shot({ id: "label2", a: ["s4", 0], b: W_("s4", 9), fade: [0.9, 0.22], bg: { layers: [{ depth: 0, svg: BG("#6e4d2e") }] }, cam: { from: [40, 0, 0.18], to: [-20, 0, 0.26] },
  build(S) { S.layer(`<g transform="rotate(-3 960 540)"><rect x="300" y="300" width="1320" height="480" fill="${PAL.paper}" stroke="#000" stroke-width="8"/>
      <text x="380" y="420" font-family="${HAND}" font-size="64" fill="#1c2633">Return to:</text><text x="380" y="530" font-family="${HAND}" font-size="96" fill="#1c2633">Prof. —— ——</text>
      <text x="380" y="650" font-family="${HAND}" font-size="80" fill="#1c2633">Northwestern University</text></g>`, 0.6);
    S.layer(`<g data-p="hl" style="opacity:0"><rect x="360" y="590" width="900" height="90" fill="${PAL.red}" opacity=".22"/></g>`, 0.6);
    S.D.key(S.q("hl"), "opacity", D.W("s4", 7), 1, 0.4, "power1.out"); S.layer(vign(.9), 1); } });
D.shot({ id: "nu", a: W_("s4", 9), b: ["s5", 0], cam: { from: [-60, 0, 0.02], to: [40, -10, 0.1] },
  bg: { layers: [{ depth: 0.2, svg: FLOWBG("f05") }] },
  build(S) { [[431, 410], [800, 445], [1130, 330], [1225, 430]].forEach(([x, y], i) => { S.layer(`<g data-p="ll${i}">${glow(x * 2040 / 1376 - 60, y * 1139 / 768 - 30, 160, 140, "#f7e2b0", .35)}</g>`, 0.2); flicker(S, "ll" + i, S.t0, S.t1, 7 + i); });
    S.layer(`<g data-p="fg">${glow(600, 900, 1100, 160, "#c9d3df", .16)}</g>`, 0.6); drift(S, "fg", S.t0, S.t1, 140, 0);
    DATELINE(S, "dl4", "NORTHWESTERN UNIVERSITY · EVANSTON", D.W("s4", 9) + 0.2, 110);
    S.layer(GRADE() + vign(.85), 1); } });

/* 5. May 26: the officer opens it (shadow puppets, no injury shown) */
D.shot({ id: "campus", a: ["s5", 0], b: ["s6", 0], cam: { from: [0, 0, 0.02], to: [30, 0, 0.1] },
  bg: { layers: [{ depth: 0.05, svg: `${BG("#0b1018")}` }, { depth: 0.25, svg: `<path d="M220 700V330L560 210L900 330V700Z" fill="#141c26" stroke="#000" stroke-width="8"/>${[0, 1, 2, 3].map((i) => `<rect x="${290 + i * 150}" y="400" width="80" height="110" fill="${i === 2 ? "#e0a24a" : "#0b1018"}" opacity=".9"/>`).join("")}
      <path d="M1100 700V380H1720V700Z" fill="#121a24" stroke="#000" stroke-width="8"/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${1140 + i * 95}" y="440" width="50" height="80" fill="#0b1018"/>`).join("")}` },
                     { depth: 0.5, svg: `${rect(-300, 700, 2520, 500, "#0d1118")}<path d="M-300 760H2220" stroke="#1d2530" stroke-width="6"/>` }] },
  build(S) { RECON(S);
    S.layer(`<g transform="translate(1040 828)"><rect x="-60" y="-50" width="120" height="70" fill="#6f4e2c" stroke="#000" stroke-width="5"/><path d="M-60 -50L-40 -70H80L60 -50Z" fill="#8a6237" stroke="#000" stroke-width="5"/></g>`, 0.7);
    S.layer(agentSVG("of1", 300, 800, 1.0, 1, true), 0.7);
    const tb = D.W("s5", 12); shadowWalk(S, "of1", S.t0 + 0.2, D.W("s5", 7), 560, 0.4); shadowPoint(S, "of1", D.W("s5", 8));
    flash(S, tb, "#fff", 0.6); S.layer(`<g data-p="smk" style="opacity:0">${glow(1040, 700, 420, 260, "#a8b2c0", .55)}${glow(980, 620, 300, 200, "#7b8594", .5)}</g>`, 0.6);
    S.D.key(S.q("smk"), "opacity", tb, 1, 0.6, "power2.out"); drift(S, "smk", tb, S.t1, 60, -80, 1.3); shadowRecoil(S, "of1", tb + 0.05);
    S.layer(vign(.9), 1); } });

/* 6. a year later: the gift-wrapped box (scene: gift) */
D.shot({ id: "gift", a: ["s6", 0], b: ["s7", 0], cam: { from: [0, 0, 0.02], to: [-30, 0, 0.1] }, bg: { layers: [{ depth: 0.3, svg: SCN.gift() }] },
  build(S) { S.layer(`<g data-p="gl">${glow(1300, 360, 380, 240, PAL.amber, .25)}</g>`, 0.3); flicker(S, "gl", S.t0, S.t1, 6); } });

/* 7. Flight 444: smoke in the cargo hold */
D.shot({ id: "jet", a: ["s7", 0], b: ["s8", 0], cam: { from: [0, 0, 0.02], to: [0, 0, 0.1] },
  bg: { layers: [{ depth: 0.05, svg: `${BG("#060b14")}${MOON(300, 200)}` }, { depth: 0.3, svg: CLOUDS(720, "#15202f", 14, 3) }, { depth: 0.9, svg: CLOUDS(900, "#1d2a3c", 12, 8) }] },
  build(S) { S.layer(part("plane", 960, 470, `<g transform="translate(960 470)">${PLANE}</g>`), 0.6); drift(S, "plane", S.t0, S.t1, 260, -40);
    S.layer(part("smoke", 1000, 520, `${glow(1000, 520, 190, 90, "#9aa4b2", .8)}${glow(860, 545, 260, 110, "#7d8796", .7)}${glow(680, 570, 330, 140, "#5d6674", .6)}`), 0.6);
    const ts = D.W("s7", 3); const sm = S.q("smoke"); sm.style.opacity = "0"; S.D.key(sm, "opacity", ts, 0, 0); S.D.key(sm, "opacity", ts, 1, 1.2, "power1.out"); drift(S, "smoke", ts, S.t1, 200, -30, 1.3);
    DATELINE(S, "dl7", "NOVEMBER 15, 1979 · FLIGHT 444", D.W("s7", 0) + 0.2);
    S.layer(vign(.9), 1); } });

/* 8. the plane lands safely (F6) */
D.shot({ id: "runway", a: ["s8", 0], b: ["s9", 0], cam: { from: [0, -10, 0.0], to: [0, -20, 0.1] }, bg: { layers: [{ depth: 0.15, svg: FLOWBG("f06") }] },
  build(S) { S.layer(`<g data-p="rl">${glow(1385, 495, 60, 30, "#ff3a3a", .8)}${glow(1430, 495, 60, 30, "#ff3a3a", .8)}</g>`, 0.15);
    for (let t = S.t0; t < S.t1 - 0.5; t += 0.6) { S.D.key(S.q("rl"), "opacity", t, 0.25, 0.05, "none"); S.D.key(S.q("rl"), "opacity", t + 0.3, 1, 0.05, "none"); }
    S.layer(`<g data-p="mist">${glow(900, 880, 1300, 160, "#c9d3df", .12)}</g>`, 0.6); drift(S, "mist", S.t0, S.t1, -120, 0);
    S.layer(part("tr", 960, 840, `<rect x="580" y="790" width="760" height="76" fill="#050608" opacity=".8"/>${text("12 TREATED FOR SMOKE", 960, 842, 40, PAL.paper, { ls: 8 })}`), 0); popIn(S, "tr", D.W("s8", 10));
    S.layer(GRADE(.1) + vign(.85), 1); } });

/* 9. a federal crime: the FBI is in (F7, the detective) */
D.shot({ id: "fbiin", a: ["s9", 0], b: ["s10", 0], cam: { from: [0, 0, 0.02], to: [20, -10, 0.08] }, bg: { layers: [{ depth: 0.15, svg: FLOWBG("f07", { exact: 1 }) }] },
  build(S) { RECON(S); S.layer(rig2SVG("dt", "det", 1235, 378, 1.1, true), 0.15); r2pose(S, "dt", S.t0, "rest"); r2breath(S, "dt", S.t0, S.t1);
    r2pose(S, "dt", D.W("s9", 9), "point", 0.6, "power2.out");
    stamp(S, "st-fbi", "FBI", 600, 260, D.W("s9", 11), -8, 120); S.layer(GRADE(.14) + vign(.85), 1); } });

/* 10. 1980: a book (scene: book), cut to black on "bomb" */
D.shot({ id: "book", a: ["s10", 0], b: ["s10", 1], fade: [0.55, 0.15], cam: { from: [0, 0, 0.02], to: [0, 20, 0.14] }, bg: { layers: [{ depth: 0.3, svg: SCN.book() }] },
  build(S) { const tb = D.W("s10", 19); flash(S, tb, "#fff", 0.3);
    S.layer(`<g data-p="cut" style="opacity:0">${rect(-300, -300, 2520, 1680, "#000")}</g>`, 1); S.D.key(S.q("cut"), "opacity", tb + 0.05, 1, 0.12, "none"); } });

/* 11. UNABOM */
D.shot({ id: "unabom", a: ["s10", 1], b: ["s11", 1], fade: [0.5, 0.4], bg: { layers: [{ depth: 0.1, svg: `${BG("#0a0d12")}<rect x="260" y="120" width="1400" height="700" fill="#c9a86a" stroke="#000" stroke-width="10"/><rect x="260" y="80" width="420" height="70" fill="#c9a86a" stroke="#000" stroke-width="10"/>` }] }, cam: { from: [0, 0, 0.02], to: [0, 0, 0.12] },
  build(S) { S.layer(part("u1", 960, 340, `${text("UN", 700, 380, 150, PAL.red, { w: 800 })}${text("IVERSITY", 1090, 380, 110, "#2a2016", { w: 800, ls: 6 })}`), 0.4); popIn(S, "u1", D.W("s11", 0));
    S.layer(part("u2", 960, 520, `${text("A", 700, 560, 150, PAL.red, { w: 800 })}${text("IRLINE", 1050, 560, 110, "#2a2016", { w: 800, ls: 6 })}`), 0.4); popIn(S, "u2", D.W("s11", 1));
    S.layer(part("u3", 960, 700, `${text("BOM", 760, 740, 150, PAL.red, { w: 800 })}${text("BER", 1140, 740, 110, "#2a2016", { w: 800, ls: 6 })}`), 0.4); popIn(S, "u3", D.W("s11", 3));
    stamp(S, "st-un", "UNABOM", 1340, 230, D.W("s11", 9), 8, 90); S.layer(vign(.85), 1); } });
BLACK("int2", ["s11", 1], ["s12", 0]);

/* ---------------- CHAPTER 2: THE MAN IN THE WOODS ---------------- */
/* 12. Montana: the forest at night */
D.shot({ id: "forest", a: ["s12", 0], b: ["s13", 0], fade: [1.2, 0.4], cam: { from: [-80, 0, 0.02], to: [60, -10, 0.12] },
  bg: { layers: [{ depth: 0.05, svg: `${BG("#08111c")}${MOON(1560, 180)}` }, { depth: 0.25, svg: FOREST(11).far + rect(-300, 700, 2520, 600, "#0b141f") }, { depth: 0.5, svg: CABIN(1080, 760, 1) + glow(1150, 690, 160, 90, PAL.amber, .45) }, { depth: 0.9, svg: FOREST(29).near }] },
  build(S) { S.layer(`<g data-p="sn">${snow(160, 4)}</g>`, 1.1); drift(S, "sn", S.t0, S.t1, -40, 160);
    S.layer(`<g data-p="fog">${glow(960, 860, 1400, 160, "#9fb6d4", .18)}</g>`, 0.7); drift(S, "fog", S.t0, S.t1, 120, 0);
    S.layer(part("ft", 1080, 520, `<rect x="900" y="480" width="360" height="60" fill="#050608" opacity=".8"/>${text("10 × 14 FT", 1080, 522, 36, PAL.paper, { ls: 8 })}`), 0.5); popIn(S, "ft", D.W("s12", 14));
    S.layer(vign(.9), 1); } });

/* 13. no electricity, no water; built with his brother */
D.shot({ id: "cabin", a: ["s13", 0], b: ["s14", 0], cam: { from: [0, 0, 0.08], to: [0, -20, 0.2] },
  bg: { layers: [{ depth: 0.1, svg: `${BG("#08111c")}${FOREST(5).far}${rect(-300, 760, 2520, 600, "#d9e1ea", .16)}` }, { depth: 0.5, svg: CABIN(960, 860, 2.1) + glow(1120, 640, 260, 150, PAL.amber, .5) }] },
  build(S) { S.layer(`<g data-p="sn2">${snow(220, 9)}</g>`, 1.1); drift(S, "sn2", S.t0, S.t1, -30, 140);
    [["NO ELECTRICITY", 1, 250], ["NO RUNNING WATER", 4, 340], ["BUILT IN THE EARLY 1970s", 9, 430]].forEach(([t, w, y], i) => {
      S.layer(part("nl" + i, 400, y, text(t, 200, y, 50, PAL.paper, { anchor: "start", ls: 10 })), 0); popIn(S, "nl" + i, D.W("s13", w), 1.25); });
    S.layer(vign(.9), 1); } });

/* 14. Ted Kaczynski: Harvard at sixteen, Berkeley 1967 (F3, a reconstruction) */
D.shot({ id: "lecturer", a: ["s14", 0], b: ["s15", 0], cam: { from: [40, 0, 0.02], to: [-40, -10, 0.12] }, bg: { layers: [{ depth: 0.2, svg: FLOWBG("f03") }] },
  build(S) { RECON(S); DUST(S, "du14", 70, 14, S.t0, S.t1, .45);
    S.layer(part("nm", 1500, 170, `<rect x="1180" y="120" width="640" height="84" fill="#050608" opacity=".85"/>${text("TED KACZYNSKI", 1500, 178, 50, "#f2ece0", { ls: 10 })}`), 0); popIn(S, "nm", D.W("s14", 3));
    [["HARVARD · 1958", 10, 720], ["BERKELEY · 1967", 20, 810]].forEach(([t, w, y], i) => {
      S.layer(part("cd" + i, 1500, y, `<rect x="1220" y="${y - 50}" width="560" height="70" fill="${PAL.paper}" stroke="#000" stroke-width="4"/>${text(t, 1500, y, 38, "#1b1b1b", { ls: 6 })}`), 0); popIn(S, "cd" + i, D.W("s14", w), 1.3); });
    S.layer(GRADE(.1) + vign(.85), 1); } });

/* 15. 1969: he walks away (scene: walk) */
D.shot({ id: "walk", a: ["s15", 0], b: ["s16", 0], cam: { from: [0, 0, 0.02], to: [-60, 0, 0.1] }, bg: { layers: [{ depth: 0.3, svg: SCN.walk() }] }, build(S) { RECON(S); } });

/* 16. inside the cabin: he builds by hand (the puppet at the bench) */
D.shot({ id: "inside", a: ["s16", 0], b: ["s17", 0], cam: { from: [0, 0, 0.04], to: [-50, -20, 0.2] },
  bg: { layers: [{ depth: 0.15, svg: `${BG("#0b0806")}${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `<path d="M-200 ${80 + i * 100}H2120" stroke="#1a120c" stroke-width="40"/>`).join("")}${glow(760, 520, 760, 520, PAL.amber, .34)}` }] },
  build(S) { RECON(S); S.layer(rigSVG("cr", 800, 232, 1.2, "body"), 0.55); rigBreath(S, "cr", S.t0, S.t1);
    S.layer(`<path d="M-200 610H2120V1300H-200Z" fill="#140d08"/><path d="M-200 610H2120" stroke="#4a3220" stroke-width="8"/>
      <g transform="translate(946 572)"><rect x="-70" y="-10" width="140" height="50" fill="#6f4e2c" stroke="#000" stroke-width="5"/><path d="M-70 -10L-50 -30H90L70 -10Z" fill="#8a6237" stroke="#000" stroke-width="5"/></g>
      ${[0, 1, 2, 3].map((i) => `<rect x="${330 + i * 60}" y="${580 - i * 6}" width="44" height="60" fill="#5a4630" stroke="#000" stroke-width="4"/>`).join("")}
      <g transform="translate(640 580)"><path d="M-70 0H70L40 -60H-40Z" fill="#20262e" stroke="#000" stroke-width="5"/><path d="M0 -60V-200" stroke="#14181d" stroke-width="14"/></g>`, 0.55);
    S.layer(`<g data-p="lmp">${glow(640, 530, 360, 220, PAL.amber, .55)}</g>`, 0.6); flicker(S, "lmp", S.t0, S.t1, 8);
    const PIPE = part("cr-p1", 212, 300, `<rect x="198" y="293" width="30" height="15" rx="3" fill="#7d8790" stroke="#000" stroke-width="3"/><rect x="194" y="291" width="6" height="19" fill="#5d666e" stroke="#000" stroke-width="2"/><rect x="226" y="291" width="6" height="19" fill="#5d666e" stroke="#000" stroke-width="2"/>`);
    const BLOCK = part("cr-p2", 246, 299, `<rect x="236" y="290" width="22" height="18" fill="#8a6237" stroke="#000" stroke-width="3"/>`);
    S.layer(rigSVG("cr", 800, 232, 1.2, "arms", PIPE + BLOCK), 0.55);
    rigBench(S, "cr", S.t0, S.t1, [["cr-p1", [212, 300]], ["cr-p2", [246, 299]]]);
    S.layer(part("hb", 420, 150, text("BUILT BY HAND", 420, 165, 40, PAL.paper, { ls: 8 })), 0); popIn(S, "hb", D.W("s16", 15));
    DUST(S, "du16", 50, 16, S.t0, S.t1, .4); S.layer(vign(.92), 1); } });

/* 17. no fingerprints / false clues / FC engraved */
D.shot({ id: "prints", a: ["s17", 0], b: W_("s17", 3), bg: { layers: [{ depth: 0, svg: `${BG("#0a0d12")}${glow(960, 520, 700, 460, PAL.cold, .2)}` }] }, cam: { from: [0, 0, 0.05], to: [0, 0, 0.12] },
  build(S) { S.layer(part("fp", 960, 520, FINGERPRINT(960, 560, 1.6)), 0.6);
    S.layer(part("x", 960, 520, `<path d="M700 260L1220 780M1220 260L700 780" stroke="${PAL.red}" stroke-width="34" stroke-linecap="round"/>`), 0.8);
    const tx = D.W("s17", 2); const e = S.q("x"); e.style.visibility = "hidden"; S.D.tl.set(e, { visibility: "visible" }, tx);
    S.D.key(e, "--s", tx, 1.6, 0); S.D.key(e, "--s", tx, 1, 0.14, "power4.in"); S.layer(vign(.9), 1); } });
D.shot({ id: "clues", a: W_("s17", 3), b: W_("s17", 10), bg: { layers: [{ depth: 0.2, svg: `${BG("#cfc3a6")}${[...Array(14)].map((_, i) => `<path d="M${i * 150 - 100} -100L${i * 150 + 200} 1200" stroke="#b5a785" stroke-width="3"/>`).join("")}${[...Array(9)].map((_, i) => `<path d="M-200 ${i * 140}H2200" stroke="#b5a785" stroke-width="3"/>`).join("")}` }] }, cam: { from: [60, 0, 0.04], to: [-60, 0, 0.14] },
  build(S) { const arrows = [[300, 300, 20], [640, 520, -30], [1000, 330, 160], [1320, 640, 200], [1600, 380, -150]];
    arrows.forEach(([x, y, r], i) => { S.layer(part("ar" + i, x, y, `<g transform="rotate(${r} ${x} ${y})"><path d="M${x - 120} ${y}H${x + 80}" stroke="${PAL.red}" stroke-width="16"/><path d="M${x + 60} ${y - 40}L${x + 130} ${y}L${x + 60} ${y + 40}Z" fill="${PAL.red}"/></g>`), 0.5);
      popIn(S, "ar" + i, S.t0 + 0.15 + i * 0.3, 1.6); });
    S.layer(part("fc", 960, 150, text("FALSE CLUES", 960, 175, 76, "#1b1b1b", { ls: 20 })), 0); popIn(S, "fc", D.W("s17", 5));
    S.layer(vign(.7), 1); } });
D.shot({ id: "engrave", a: W_("s17", 10), b: ["s18", 0], cam: { from: [0, 0, 0.04], to: [0, 0, 0.16] }, bg: { layers: [{ depth: 0.3, svg: SCN.engrave() }] },
  build(S) { S.layer(`<g data-p="sh">${glow(700, 520, 260, 120, "#e8eef5", .3)}</g>`, 0.3); drift(S, "sh", S.t0, S.t1, 520, 0); } });

/* 18. universities, airlines, businesses, homes; 18a: chosen at random */
D.shot({ id: "targets", a: ["s18", 0], b: ["s18a", 0], cam: { from: [0, 0, 0.02], to: [0, 0, 0.1] }, bg: { layers: [{ depth: 0.3, svg: SCN.targets() }] }, build() {} });
D.shot({ id: "library", a: ["s18a", 0], b: ["s18a", 1], cam: { from: [-40, 0, 0.04], to: [40, 0, 0.14] }, bg: { layers: [{ depth: 0.3, svg: SCN.library() }] },
  build(S) { DUST(S, "du18", 60, 18, S.t0, S.t1, .45); } });
BLACK("int3", ["s18a", 1], ["s19", 0]);

/* ---------------- CHAPTER 3: THE HUNT ---------------- */
/* 19. one task force: FBI, ATF, Postal Inspection (F7) */
D.shot({ id: "taskforce", a: ["s19", 0], b: ["s20", 0], fade: [0.9, 0.4], cam: { from: [-40, 0, 0.04], to: [40, -10, 0.12] }, bg: { layers: [{ depth: 0.15, svg: FLOWBG("f07", { exact: 1 }) }] },
  build(S) { [["FBI", 8, 560], ["ATF", 10, 960], ["POSTAL INSPECTION", 13, 1360]].forEach(([t, w, x], i) => {
      S.layer(part("sl" + i, x, 520, `<circle cx="${x}" cy="520" r="130" fill="#0c1420" stroke="${PAL.cold}" stroke-width="6" opacity=".95"/><circle cx="${x}" cy="520" r="112" fill="none" stroke="${PAL.cold}" stroke-width="2" opacity=".7"/>${text(t, x, t.length > 4 ? 532 : 545, t.length > 4 ? 26 : 64, "#e9e2d2", { ls: t.length > 4 ? 2 : 10 })}`), 0.6);
      popIn(S, "sl" + i, D.W("s19", w), 1.5); });
    S.layer(part("tf", 960, 820, `<rect x="560" y="770" width="800" height="80" fill="#050608" opacity=".85"/>${text("ONE TASK FORCE", 960, 825, 48, PAL.paper, { ls: 12 })}`), 0.6); popIn(S, "tf", D.W("s19", 16));
    S.layer(GRADE(.3) + vign(.88), 1); } });
/* 20. 150+ investigators, almost no evidence */
D.shot({ id: "agents", a: ["s20", 0], b: ["s21", 0], cam: { from: [0, 0, 0.04], to: [0, 0, 0.1] }, bg: { layers: [{ depth: 0.15, svg: FLOWBG("f07", { exact: 1 }) }] },
  build(S) { S.layer(agentSVG("ag1", 120, 930, 1.35, 1) + agentSVG("ag2", 1800, 930, 1.35, -1), 0.6); shadowWalk(S, "ag1", S.t0, S.t1, 300, 0.55); shadowWalk(S, "ag2", S.t0 + 0.3, S.t1, -300, 0.55);
    S.layer(`<rect x="560" y="330" width="800" height="380" fill="#050608" opacity=".82"/>`, 0.6);
    bigCounter(S, "k150", 150, 960, 560, D.W("s20", 3), 1.4, "INVESTIGATORS", "#e9e2d2", (v) => v + (v === 150 ? "+" : ""));
    S.layer(part("ne", 960, 800, text("ALMOST NO EVIDENCE", 960, 815, 46, PAL.red, { ls: 12 })), 1); popIn(S, "ne", D.W("s20", 11));
    S.layer(GRADE(.2) + vign(.88), 1); } });
/* 21: Map Motion (Timeline clip m21) */
/* 21a. the Boeing plant: the evidence is lost (scene: evidence) */
D.shot({ id: "evidence", a: ["s21a", 0], b: ["s22", 0], cam: { from: [0, 0, 0.02], to: [0, 20, 0.12] }, bg: { layers: [{ depth: 0.3, svg: SCN.evidence() }] }, build() {} });

/* 22. Sacramento 1985 (F8), then his name on black */
D.shot({ id: "store", a: ["s22", 0], b: W_("s22", 16), cam: { from: [-30, 0, 0.02], to: [30, -10, 0.1] }, bg: { layers: [{ depth: 0.15, svg: FLOWBG("f08") }] },
  build(S) { S.layer(`<g data-p="bulb">${glow(1390, 280, 160, 120, "#f7d9a0", .45)}</g>`, 0.15); flicker(S, "bulb", S.t0, S.t1, 22);
    DATELINE(S, "dl22", "SACRAMENTO · DECEMBER 1985", D.W("s22", 0) + 0.2); S.layer(GRADE(.16) + vign(.85), 1); } });
D.shot({ id: "name22", a: W_("s22", 16), b: ["s23", 0], fade: [0.6, 0.5], bg: { layers: [{ depth: 0, svg: BG("#020202") }] }, build(S) { NAMECARD(S, "n22", "HUGH SCRUTTON", "SACRAMENTO · DECEMBER 11, 1985"); } });

/* 23. Salt Lake City 1987: a witness at a window (scene: window) - identity and gender never shown */
D.shot({ id: "witness", a: ["s23", 0], b: ["s24", 0], cam: { from: [0, 0, 0.02], to: [20, 0, 0.1] },
  bg: { layers: [{ depth: 0.2, svg: `${BG("#0b1019")}${glow(960, 300, 1300, 600, "#1c2a40", .5)}<rect x="1080" y="190" width="620" height="440" fill="#14130f" stroke="#000" stroke-width="8"/><rect x="1100" y="210" width="580" height="400" fill="#e6c27a" opacity=".86"/>
      ${text("COMPUTERS", 1390, 290, 54, "#4a3010", { ls: 10 })}<defs><filter id="wbl"><feGaussianBlur stdDeviation="9"/></filter></defs>
      <g filter="url(#wbl)" opacity=".7"><ellipse cx="1560" cy="430" rx="44" ry="52" fill="#3a2a16"/><path d="M1470 610C1474 520 1510 490 1560 486C1610 490 1646 520 1650 610Z" fill="#3a2a16"/></g>
      ${glow(1390, 640, 760, 380, PAL.amber, .26)}` },
    { depth: 0.45, svg: `${rect(-300, 760, 2520, 600, "#07090c")}<path d="M-300 760H2220" stroke="#1c2530" stroke-width="4"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${100 + i * 330} 850L${170 + i * 330} 1080" stroke="#d8d0b0" stroke-width="5" opacity=".3"/>`).join("")}` }] },
  build(S) { RECON(S); DATELINE(S, "dl23", "SALT LAKE CITY · FEBRUARY 1987", S.t0 + 0.2, 110);
    const tBox = D.W("s23", 13), X0 = -200, X1 = 640, GY = 850;
    S.layer(`${glow(560, 760, 760, 240, "#5d6f8a", .35)}${glow(1300, 700, 700, 200, PAL.amber, .2)}`, 0.45);   /* light on the ground so the figure reads */
    S.layer(`<g data-p="bx" style="opacity:0"><rect x="${X1 + 60}" y="${GY - 58}" width="96" height="60" fill="#6b4c2c" stroke="#000" stroke-width="5"/><path d="M${X1 + 60} ${GY - 58}l14-14h96l-14 14z" fill="#7f5a34" stroke="#000" stroke-width="5"/></g>`, 0.45);
    S.layer(agentSVG("hm", X0, GY, 1.15, 1, "hood"), 0.45);
    shadowWalk(S, "hm", S.t0 + 0.2, tBox - 0.3, X1 - X0, 0.42);
    S.D.key(S.q("hm-bob"), "--r", tBox - 0.3, 14, 0.35, "power2.out"); S.D.key(S.q("hm-aF"), "--r", tBox - 0.3, 30, 0.35, "power2.out");
    S.D.key(S.q("bx"), "opacity", tBox, 1, 0.15, "none");
    S.D.key(S.q("hm-bob"), "--r", tBox + 0.25, 0, 0.35, "power2.out"); S.D.key(S.q("hm-aF"), "--r", tBox + 0.25, 0, 0.35, "power2.out");
    shadowWalk(S, "hm", tBox + 0.6, S.t1, X1 - X0 + 520, 0.42);
    S.layer(vign(.85), 1); } });
/* 24. the composite sketch, drawn line by line (F9) */
D.shot({ id: "sketch", a: ["s24", 0], b: ["s25", 0], cam: { from: [0, 0, 0.0], to: [0, -20, 0.16] }, bg: { layers: [{ depth: 0.2, svg: FLOWBG("f09") }] },
  build(S) { S.layer(`<g transform="translate(0 150)"><g data-p="wipe"><rect x="400" y="0" width="1240" height="1100" fill="#ece6da"/></g></g>`, 0.2);
    S.D.key(S.q("wipe"), "--sy", S.t0, 1, 0); S.D.key(S.q("wipe"), "--y", S.t0, 0, 0); S.D.key(S.q("wipe"), "--y", S.t0 + 0.3, 1100, Math.max(1, D.W("s24", 10) - S.t0 - 0.3), "power1.inOut");
    S.layer(GRADE(.08) + vign(.8), 1); } });
/* 25. silence: six years (scene: calendar) */
D.shot({ id: "calendar", a: ["s25", 0], b: ["s26", 0], cam: { from: [0, 0, 0.02], to: [0, 0, 0.14] }, bg: { layers: [{ depth: 0.3, svg: SCN.calendar() }] }, build() {} });
/* 26: Map Motion (Timeline clip m26) */
/* 26a. every package from the Bay Area (scene: postmark) */
D.shot({ id: "postmark", a: ["s26a", 0], b: ["s27", 0], cam: { from: [0, 0, 0.02], to: [20, 0, 0.12] }, bg: { layers: [{ depth: 0.3, svg: SCN.postmark() }] }, build() {} });

/* 27. December 1994, New Jersey (F10), his name */
D.shot({ id: "house94", a: ["s27", 0], b: W_("s27", 15), cam: { from: [0, 0, 0.0], to: [0, -10, 0.1] }, bg: { layers: [{ depth: 0.15, svg: FLOWBG("f10") }] },
  build(S) { S.layer(`<g data-p="sn3">${snow(140, 27)}</g>`, 1.05); drift(S, "sn3", S.t0, S.t1, -30, 120);
    DATELINE(S, "dl27", "NEW JERSEY · DECEMBER 10, 1994", D.W("s27", 0) + 0.2); S.layer(GRADE(.14) + vign(.85), 1); } });
D.shot({ id: "name27", a: W_("s27", 15), b: ["s28", 0], fade: [0.6, 0.5], bg: { layers: [{ depth: 0, svg: BG("#020202") }] }, build(S) { NAMECARD(S, "n27", "THOMAS MOSSER", "NEW JERSEY · DECEMBER 10, 1994"); } });
/* 28. April 1995, Sacramento (F11), his name */
D.shot({ id: "office95", a: ["s28", 0], b: W_("s28", 13), cam: { from: [0, 0, 0.02], to: [40, -20, 0.14] }, bg: { layers: [{ depth: 0.15, svg: FLOWBG("f11") }] },
  build(S) { S.layer(`<g data-p="win">${glow(1185, 485, 160, 90, "#f7d9a0", .35)}</g>`, 0.15); flicker(S, "win", S.t0, S.t1, 28);
    DATELINE(S, "dl28", "SACRAMENTO · APRIL 24, 1995", D.W("s28", 0) + 0.2); S.layer(GRADE(.14) + vign(.85), 1); } });
D.shot({ id: "name28", a: W_("s28", 13), b: ["s29", 0], fade: [0.6, 0.4], bg: { layers: [{ depth: 0, svg: BG("#020202") }] }, build(S) { NAMECARD(S, "n28", "GILBERT MURRAY", "SACRAMENTO · APRIL 24, 1995"); } });
/* 29: Map Motion (m29: all 16 devices) + lower third, then: no face */
D.shot({ id: "noface", a: W_("s29", 7), b: ["s29", 1], bg: { layers: [{ depth: 0, svg: `${BG("#05070a")}${glow(960, 480, 600, 500, PAL.cold, .25)}` }] }, cam: { from: [0, 0, 0.0], to: [0, 0, 0.16] },
  build(S) { S.layer(part("hd", 960, 540, HOODED(960, 560, 1.7)), 0.6);
    S.layer(part("q", 960, 520, text("?", 960, 600, 260, PAL.red, { w: 800 })), 0.8); popIn(S, "q", D.W("s29", 9), 1.8); S.layer(vign(.95), 1); } });
BLACK("mid", ["s29", 1], ["s30", 0]);

/* ---------------- CHAPTER 4: THE MANIFESTO ---------------- */
/* 30-31. the letter to the newspapers, typed as he speaks */
D.shot({ id: "demand", a: ["s30", 0], b: ["s32", 0], fade: [0.9, 0.4], bg: { layers: [{ depth: 0.1, svg: `${BG("#0a0504")}${glow(960, 420, 900, 520, PAL.red, .32)}` }] }, cam: { from: [0, 0, 0.04], to: [0, 30, 0.16] },
  build(S) { S.layer(`<rect x="560" y="90" width="800" height="560" fill="#ece3cc" stroke="#000" stroke-width="6"/>`, 0.45);
    typed(S, "d0", "TO THE NEWSPAPERS", 960, 170, 34, "#3a3a3a", D.W("s30", 6), 16, { ls: 6, depth: 0.45 });
    let t = typed(S, "d1", "PUBLISH IT", 960, 290, 64, "#1a1a1a", D.W("s31", 0), 12, { ls: 8, depth: 0.45 });
    typed(S, "d2", "35,000 WORDS", 960, 390, 48, "#1a1a1a", D.W("s31", 3), 14, { ls: 6, depth: 0.45 });
    typed(S, "d3", "AND THE KILLING WILL STOP.", 960, 500, 42, PAL.red, D.W("s31", 8), 16, { ls: 4, depth: 0.45 });
    S.layer(TYPEWRITER(960, 900), 0.7); S.layer(part("yr95", 1650, 150, text("JUNE 1995", 1650, 170, 56, PAL.red, { ls: 8 })), 1); popIn(S, "yr95", D.W("s30", 2));
    S.layer(vign(.9), 1); } });
/* 32. the FBI decision, recomposed: the detective behind the desk with the file (F7) */
D.shot({ id: "decision", a: ["s32", 0], b: ["s32a", 0], cam: { from: [40, 10, 0.12], to: [60, 0, 0.26] }, bg: { layers: [{ depth: 0.6, svg: FLOWBG("f07", { exact: 1 }) }] },
  build(S) { RECON(S); const X = 1050, Y = 434, sc = .8, rd0 = S.t0 + 0.3, DP = 0.6;
    S.layer(rig2SVG("dd", "det", X, Y, sc, false), DP); r2pose(S, "dd", S.t0, "rest");
    const fw = 128 * sc, fh = 124 * sc, fy0 = 586, fy1 = Y + 118 * sc;
    S.layer(`<g transform="translate(${X} ${fy1})"><g data-p="fold"><g transform="translate(${-X} ${-fy1})">${FOLDER("fo", X, fy1, fw, fh)}</g></g></g>`, DP);
    S.layer(rig2Hands("dd", "det", X, Y, sc, false), DP); r2pose(S, "dd", S.t0, "rest", 0, null, true); r2breath(S, "dd", S.t0, S.t1, true);
    S.D.key(S.q("fold"), "--y", S.t0, fy0 - fy1, 0); r2pose(S, "dd", rd0, "hold", 0.9, "power2.inOut", true); S.D.key(S.q("fold"), "--y", rd0, 0, 0.9, "power2.inOut");
    /* the desk front stays in front of him */
    S.layer(`<defs><clipPath id="dk32"><polygon points="922,603 1475,603 1475,850 922,850"/><rect x="1150" y="552" width="190" height="52"/><rect x="985" y="572" width="40" height="32"/><rect x="1040" y="586" width="110" height="18"/></clipPath></defs><g clip-path="url(#dk32)">${FLOWBG("f07", { exact: 1 })}</g>`, DP);
    S.layer(`<rect x="70" y="240" width="560" height="200" fill="#050608" opacity=".84"/>${text("GIVING IN TO A KILLER", 350, 330, 40, PAL.red, { ls: 3 })}${text("IS DANGEROUS", 350, 390, 40, PAL.red, { ls: 3 })}`.replace(/^/, `<g data-p="ag">`) + `</g>`, 0); popIn(S, "ag", D.W("s32", 7), 1.05);
    S.layer(`<g data-p="fo2"><rect x="1310" y="240" width="560" height="200" fill="#050608" opacity=".84"/>${text("SOMEONE MIGHT", 1590, 330, 40, PAL.cold, { ls: 3 })}${text("RECOGNIZE HIS VOICE", 1590, 390, 40, PAL.cold, { ls: 3 })}</g>`, 0); popIn(S, "fo2", D.W("s32", 14), 1.05);
    S.layer(GRADE(.12) + vign(.85), 1); } });
/* 32a. August 2: excerpts in both papers (scene: mastheads) */
D.shot({ id: "mastheads", a: ["s32a", 0], b: ["s33", 0], cam: { from: [0, 0, 0.02], to: [0, 0, 0.12] }, bg: { layers: [{ depth: 0.3, svg: SCN.mastheads() }] }, build() {} });
/* 33. September 19, 1995: the presses run (F12) */
D.shot({ id: "press", a: ["s33", 0], b: ["s34", 0], cam: { from: [-40, 0, 0.02], to: [40, -10, 0.14] }, bg: { layers: [{ depth: 0.15, svg: FLOWBG("f12") }] },
  build(S) { S.layer(`<g data-p="shk">${rect(-300, -300, 2520, 1680, "#000", .001)}</g>`, 0);
    stamp(S, "st-919", "SEPT 19, 1995", 1400, 230, D.W("s33", 8), 7, 70);
    S.layer(part("wp", 700, 840, `<rect x="230" y="790" width="940" height="76" fill="#050608" opacity=".82"/>${text("PRINTED IN FULL · POST &amp; TIMES", 700, 842, 38, PAL.paper, { ls: 6 })}`), 0); popIn(S, "wp", D.W("s33", 11));
    S.layer(GRADE(.12) + vign(.85), 1); } });
/* 34. 35,000 words, thousands of tips, one card lights up (scene: tips) */
D.shot({ id: "words", a: ["s34", 0], b: W_("s34", 6), bg: { layers: [{ depth: 0, svg: `${BG("#0b0d10")}${glow(960, 600, 900, 500, PAL.amber, .14)}` }] }, cam: { from: [0, 0, 0.3], to: [0, 0, -0.05] },
  build(S) { let m = ""; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) m += NEWSPAPER(-120 + c * 360, 280 + r * 260, 320, 230, "MANIFESTO", (r + c) % 2 ? 3 : -3);
    S.layer(m, 0.5); S.layer(`<rect x="460" y="330" width="1000" height="330" fill="#050608" opacity=".9"/>`, 1);
    bigCounter(S, "kw", 35000, 960, 560, S.t0 + 0.1, 1.4, "WORDS", "#e9e2d2", (v) => v.toLocaleString("en-US")); S.layer(vign(.85), 1); } });
D.shot({ id: "tips", a: W_("s34", 6), b: ["s34", 1], cam: { from: [0, 0, 0.02], to: [80, 40, 0.3] }, bg: { layers: [{ depth: 0.3, svg: SCN.tips() }] }, build() {} });
BLACK("int5", ["s34", 1], ["s35", 0]);

/* ---------------- CHAPTER 5: THE BROTHER ---------------- */
/* David seated on the chair behind the kitchen table: torso above the table edge, the table and the mugs in front of him,
   forearms drawn over the table (resting, or holding a letter) */
function seated(S, N, pose, held) { const sc = 1.15, X = KT.chairX, Y = KT.edge - 210 * sc;
  S.layer(rig2SVG(N, "bro", X, Y, sc, false, true), 0.15); r2pose(S, N, S.t0, pose);
  S.layer(kitchenFront("kf" + N), 0.15);
  if (held) S.layer(held(X, Y + 150 * sc), 0.15);
  S.layer(rig2Hands(N, "bro", X, Y, sc, false), 0.15); r2pose(S, N, S.t0, pose, 0, null, true); r2breath(S, N, S.t0, S.t1, true); }
/* 35. Schenectady: the kitchen table (F13), Linda only as a shadow from behind */
D.shot({ id: "kitchen", a: ["s35", 0], b: ["s36", 0], fade: [1.2, 0.4], cam: { from: [0, 0, 0.02], to: [0, -20, 0.12] }, bg: { layers: [{ depth: 0.15, svg: FLOWBG("f13", { exact: 1 }) }] },
  build(S) { RECON(S); S.layer(`<g data-p="lamp35">${glow(1020, 280, 260, 180, "#f7d9a0", .35)}</g>`, 0.15); flicker(S, "lamp35", S.t0, S.t1, 35);
    S.layer(LINDA(600, 830, 1.25), 0.6);
    S.layer(GRADE(.1) + vign(.86), 1); } });
/* 36. the question */
D.shot({ id: "question", a: ["s36", 0], b: ["s37", 0], bg: { layers: [{ depth: 0, svg: `${BG("#070a0f")}${glow(960, 540, 900, 420, PAL.amber, .12)}` }] }, cam: { from: [0, 0, 0.02], to: [0, 0, 0.12] },
  build(S) { typed(S, "qq0", "A QUESTION HE DOES NOT WANT TO HEAR", 960, 300, 34, "#b9b2a6", S.t0 + 0.5, 18, { ls: 6, w: 700 });
    typed(S, "qq1", "COULD YOUR BROTHER", 960, 480, 76, "#f2ece0", D.W("s36", 12), 16, { ls: 8, w: 800 });
    typed(S, "qq2", "BE THE UNABOMBER?", 960, 600, 76, PAL.red, D.W("s36", 15), 16, { ls: 8, w: 800 }); S.layer(vign(.9), 1); } });
/* 37. her husband: David Kaczynski (the brother rig, F13) */
D.shot({ id: "david", a: ["s37", 0], b: ["s38", 0], cam: { from: [0, 0, 0.04], to: [0, -10, 0.12] }, bg: { layers: [{ depth: 0.15, svg: FLOWBG("f13", { exact: 1 }) }] },
  build(S) { RECON(S); seated(S, "br", "table"); S.D.key(S.q("br-head"), "--r", S.t0 + 0.4, -2, 0.9, "power2.out");
    S.layer(part("hb37", 1380, 640, `<rect x="1060" y="560" width="640" height="150" fill="#050608" opacity=".86"/>${text("DAVID KACZYNSKI", 1380, 625, 52, "#f2ece0", { ls: 8 })}${text("HIS BROTHER", 1380, 688, 36, PAL.red, { ls: 12 })}`), 0);
    popIn(S, "hb37", D.W("s37", 3), 1.06); S.layer(GRADE(.14) + vign(.86), 1); } });
/* 38. the old letters vs the manifesto */
D.shot({ id: "letters", a: ["s38", 0], b: ["s38a", 0], bg: { layers: [{ depth: 0.05, svg: `${BG("#070a0f")}${glow(960, 540, 900, 520, PAL.cold, .2)}` }] }, cam: { from: [0, 0, 0.04], to: [0, 0, 0.16] },
  build(S) { S.layer(LETTER(220, 160, 620, 760, -6, 4) + LETTER(1080, 180, 620, 760, 5, 9), 0.4);
    S.layer(part("la", 530, 110, text("HIS LETTERS · 1971 ESSAY", 530, 110, 32, PAL.paper, { ls: 6 })) + part("lb", 1390, 110, text("THE MANIFESTO", 1390, 110, 32, PAL.paper, { ls: 6 })), 0);
    popIn(S, "la", D.W("s38", 4)); popIn(S, "lb", D.W("s38", 12));
    [[300, 330, 400], [1150, 360, 420], [320, 560, 360], [1170, 600, 380]].forEach(([x, y, w], i) => { S.layer(`<g data-p="mk${i}" style="opacity:0"><rect x="${x}" y="${y}" width="${w}" height="26" fill="${PAL.red}" opacity=".45"/></g>`, 0.4);
      S.D.key(S.q("mk" + i), "opacity", D.W("s38", 13 + i * 2), 1, 0.3, "power1.out"); });
    S.layer(vign(.9), 1); } });
/* 38a. a darker thought - the family's fear, not proof (scene: money) */
D.shot({ id: "money", a: ["s38a", 0], b: ["s39", 0], cam: { from: [0, 0, 0.02], to: [0, 0, 0.1] }, bg: { layers: [{ depth: 0.3, svg: SCN.money() }] },
  build(S) { S.layer(part("fear", 960, 800, `<rect x="660" y="765" width="600" height="56" fill="#050608" opacity=".85"/>${text("THE FAMILY'S FEAR", 960, 805, 30, "#cfc7b9", { ls: 8, w: 700 })}`), 0); popIn(S, "fear", D.W("s38a", 2)); } });
/* 39. the hardest choice: the brother | the cabin */
D.shot({ id: "choice", a: ["s39", 0], b: ["s40", 0], cam: { from: [0, 0, 0.02], to: [0, 0, 0.08] },
  bg: { layers: [{ depth: 0, svg: `${BG("#060709")}<defs><clipPath id="rh39"><rect x="960" y="0" width="960" height="1080"/></clipPath></defs><g clip-path="url(#rh39)">${FLOWBG("f14", { dx: 300 })}${rect(960, 0, 960, 1080, "#04070c", .35)}</g>${glow(480, 540, 600, 520, PAL.amber, .22)}` }] },
  build(S) { S.layer(rig2SVG("b39", "bro", 480, 250, 1.12, false), 0.1); r2pose(S, "b39", S.t0, "low"); r2breath(S, "b39", S.t0, S.t1);
    S.layer(`<path d="M960 -40V1120" stroke="#e9e2d2" stroke-width="5"/>`, 0.1);
    S.layer(part("c1", 480, 120, `<rect x="200" y="85" width="560" height="76" fill="#050608" opacity=".85"/>${text("STAY SILENT", 480, 140, 54, PAL.cold, { ls: 12 })}`), 0); popIn(S, "c1", D.W("s39", 8));
    S.layer(part("c2", 1440, 120, `<rect x="1240" y="85" width="400" height="76" fill="#050608" opacity=".85"/>${text("SPEAK", 1440, 140, 54, PAL.red, { ls: 12 })}`), 0); popIn(S, "c2", D.W("s39", 16));
    S.layer(vign(.88), 1); } });
/* 40. the family goes to the FBI: same author (F7, the detective at the board) */
D.shot({ id: "match", a: ["s40", 0], b: ["s41", 0], cam: { from: [0, 0, 0.02], to: [-20, -10, 0.08] }, bg: { layers: [{ depth: 0.15, svg: FLOWBG("f07", { exact: 1 }) }] },
  build(S) { RECON(S); S.layer(rig2SVG("d40", "det", 1235, 378, 1.1, true), 0.15); r2pose(S, "d40", S.t0, "rest"); r2breath(S, "d40", S.t0, S.t1);
    const tm = D.W("s40", 21); r2pose(S, "d40", tm - 0.75, "point", 0.6, "power2.out"); stamp(S, "st-m", "MATCH", 560, 300, tm, -9, 110); r2pose(S, "d40", Math.min(tm + 1.4, S.t1 - 0.9), "rest", 0.8, "sine.inOut");
    S.layer(GRADE(.14) + vign(.85), 1); } });
/* 41. April 3, 1996: agents surround the cabin (F14) */
D.shot({ id: "raid", a: ["s41", 0], b: ["s42", 0], cam: { from: [0, 0, 0.02], to: [0, -10, 0.12] }, bg: { layers: [{ depth: 0.15, svg: FLOWBG("f14") }] },
  build(S) { RECON(S); S.layer(BEAM(170, 760, 1, 560) + BEAM(1730, 770, -1, 540) + agentSVG("r1", 60, 930, 1.3, 1) + agentSVG("r2", 1840, 940, 1.25, -1) + agentSVG("r3", -150, 950, 1.2, 1), 0.5);
    shadowWalk(S, "r1", S.t0 + 0.1, S.t1, 520, 0.5); shadowWalk(S, "r2", S.t0 + 0.3, S.t1, -520, 0.52); shadowWalk(S, "r3", S.t0 + 0.6, S.t1, 480, 0.5);
    
    DATELINE(S, "dl41", "APRIL 3, 1996 · LINCOLN, MONTANA", D.W("s41", 0) + 0.2); S.layer(GRADE(.1) + vign(.86), 1); } });
/* 42. inside: evidence tags (F15) */
D.shot({ id: "tags", a: ["s42", 0], b: ["s42a", 0], cam: { from: [0, 0, 0.02], to: [30, -10, 0.12] }, bg: { layers: [{ depth: 0.15, svg: FLOWBG("f15") }] },
  build(S) { [["BOMB PARTS", 1, 700, 760], ["40,000 PAGES OF JOURNALS", 3, 760, 340], ["ONE FINISHED BOMB", 10, 1500, 860]].forEach(([t, w, x, y], i) => {
      S.layer(part("tg" + i, x, y, `<g transform="rotate(${[-4, 3, -3][i]} ${x} ${y})"><rect x="${x - t.length * 13 - 30}" y="${y - 40}" width="${t.length * 26 + 60}" height="64" fill="#f2e7c9" stroke="#000" stroke-width="4"/><circle cx="${x - t.length * 13 - 12}" cy="${y - 8}" r="7" fill="#000"/>${text(t, x + 6, y + 4, 32, "#1b1b1b", { ls: 4 })}</g>`), 0.15);
      popIn(S, "tg" + i, D.W("s42", w), 1.4); });
    DUST(S, "du42", 50, 42, S.t0, S.t1, .4); S.layer(GRADE(.08) + vign(.85), 1); } });
/* 42a. same author (scene: same) */
D.shot({ id: "same", a: ["s42a", 0], b: ["s43", 0], cam: { from: [0, 0, 0.02], to: [0, 0, 0.1] }, bg: { layers: [{ depth: 0.3, svg: SCN.same() }] }, build() {} });
/* 43. seventeen years ended because a family chose to speak (the brother reads, F13) */
D.shot({ id: "spoke", a: ["s43", 0], b: ["s44", 0], cam: { from: [0, 0, 0.02], to: [0, -30, 0.2] }, bg: { layers: [{ depth: 0.15, svg: FLOWBG("f13", { exact: 1 }) }] },
  build(S) { RECON(S); seated(S, "b43", "table", (lx, ly) => { const y0 = KT.edge + 26;
      return `<g><path d="M${lx - 92} ${y0}L${lx + 96} ${y0 + 4}L${lx + 122} ${y0 + 96}L${lx - 120} ${y0 + 92}Z" fill="#ece4d2" stroke="#2a2a2a" stroke-width="3"/>
      ${[0, 1, 2, 3, 4].map((i) => `<path d="M${lx - 84 - i * 5} ${y0 + 18 + i * 16}L${lx + 90 + i * 5} ${y0 + 21 + i * 16}" stroke="#4a4a7a" stroke-width="2.6" opacity=".8"/>`).join("")}</g>`; });
    S.D.key(S.q("b43-head"), "--r", S.t0 + 0.2, 9, 0.8, "sine.inOut");
    S.D.key(S.q("b43-head"), "--r", D.W("s43", 11), 2, 0.9, "power2.out");
    S.layer(GRADE(.12) + vign(.86), 1); } });

/* ---------------- ENDING ---------------- */
/* 44. guilty; four life terms plus thirty years (F16) */
D.shot({ id: "court", a: ["s44", 0], b: ["s45", 0], cam: { from: [0, 20, 0.02], to: [0, -20, 0.12] }, bg: { layers: [{ depth: 0.15, svg: FLOWBG("f16") }] },
  build(S) { S.layer(`<g opacity=".5">${rain(80, 44, .35)}</g>`, 0.9);
    stamp(S, "st-g", "GUILTY", 960, 420, D.W("s44", 6), -7, 130);
    S.layer(part("lt44", 960, 820, `<rect x="460" y="770" width="1000" height="80" fill="#050608" opacity=".86"/>${text("4 LIFE TERMS + 30 YEARS", 960, 825, 46, PAL.paper, { ls: 8 })}`), 0); popIn(S, "lt44", D.W("s44", 15));
    S.layer(GRADE(.12) + vign(.85), 1); } });
/* 45. he dies in prison in 2023: the empty cabin in snow (F14) */
D.shot({ id: "empty", a: ["s45", 0], b: ["s46", 0], cam: { from: [0, 0, 0.06], to: [0, 0, 0.0] }, bg: { layers: [{ depth: 0.15, svg: FLOWBG("f14") }] },
  build(S) { S.layer(`<g data-p="sn45">${snow(260, 45)}</g>`, 1.05); drift(S, "sn45", S.t0, S.t1, -30, 160);
    S.layer(part("y23", 960, 840, `<rect x="760" y="790" width="400" height="76" fill="#050608" opacity=".8"/>${text("2023", 960, 842, 46, PAL.paper, { ls: 12 })}`), 0); popIn(S, "y23", D.W("s45", 6));
    S.layer(GRADE(.22) + vign(.88), 1); } });
/* 46. the brother alone under the warm lamp (F13) */
D.shot({ id: "alone", a: ["s46", 0], b: ["s47", 0], cam: { from: [0, 0, 0.02], to: [0, -10, 0.1] }, bg: { layers: [{ depth: 0.15, svg: FLOWBG("f13", { exact: 1 }) }] },
  build(S) { RECON(S); seated(S, "b46", "table");
    S.D.key(S.q("b46-head"), "--r", S.t0 + 1, 10, 1.6, "sine.inOut");
    S.layer(`<g data-p="lamp46">${glow(1020, 280, 300, 200, "#f7d9a0", .4)}</g>`, 0.15); flicker(S, "lamp46", S.t0, S.t1, 46);
    S.layer(GRADE(.1) + vign(.88), 1); } });
/* 47. we remember (scene: names) - calm, no image */
D.shot({ id: "names", a: ["s47", 0], b: ["s47", 1], fade: [0.8, 0.9], cam: { from: [0, 0, 0.0], to: [0, 0, 0.04] }, bg: { layers: [{ depth: 0, svg: SCN.names() }] }, build() {} });
/* 48-49. one ending, no break: the official 16:9 logo comes up, CASE CLOSED; then the same picture rises and shrinks,
   the next-case question and the small Subscribe / Like / Comment stamps appear under it, and the lower part of the
   frame stays free for YouTube's end screen */
D.shot({ id: "ending", a: ["s47", 1], b: "end", fade: [0.9, 1.6], bg: { layers: [{ depth: 0, svg: BG("#020203") }] },
  build(S) { const t48 = D.T("s48", 0), e48 = D.T("s48", 1), t49 = D.T("s49", 0);
    S.layer(`<g data-p="bgl" style="opacity:0">${glow(960, 330, 900, 420, "#6b2a1e", .22)}</g>`, 0);
    S.layer(`<defs><radialGradient id="lgmg" cx=".5" cy=".5" r=".62"><stop offset=".62" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="lgm"><rect x="0" y="0" width="1920" height="1080" fill="url(#lgmg)"/></mask></defs><g transform="translate(960 40)"><g data-p="lg"><g transform="translate(-960 -40)"><g mask="url(#lgm)">${LOGO169()}</g></g></g></g>`, 0);
    const lg = S.q("lg"); S.D.key(lg, "--s", S.t0, 1.06, 0); S.D.key(lg, "--s", S.t0, 1.0, e48 - S.t0 + 0.6, "sine.out");
    stamp(S, "st-cc", "CASE CLOSED", 1560, 200, D.W("s48", 14), -7, 60);
    const tu = e48 + 0.7;                                     /* the picture rises and shrinks, the frame stays the same */
    S.D.key(lg, "--s", tu, 0.46, 1.3, "power2.inOut"); S.D.key(S.q("bgl"), "opacity", tu, 1, 1.3, "power1.inOut");
    S.D.key(S.q("st-cc"), "opacity", tu, 0, 0.5, "power1.in");
    typed(S, "q1", "WHO SHOULD BE THE NEXT CASE?", 960, 600, 60, "#f1ece2", Math.max(tu + 1.0, t49), 24, { ls: 4, w: 800, depth: 0 });
    S.layer(part("q2", 960, 655, text("Which case should we investigate next?", 960, 662, 30, "#c8c1b4", { w: 400, ls: 1 })), 0); popIn(S, "q2", D.W("s49", 6), 1.02);
    [["SUBSCRIBE", 700], ["LIKE", 960], ["COMMENT", 1220]].forEach(([w, x], i) => stamp(S, "cs" + i, w, x, 740, D.W("s49", 7) + 0.35 * i, i === 1 ? -3 : -6, 30));
    S.layer(vign(.6), 1); } });

/* a shot outside its window is taken out of the drawing (display), not only hidden: a part that was made visible
   (a stamp, a typed letter) must never show through another shot */
D.shots.forEach((S) => { if (S.t0 > 0) S.D.tl.set(S.el, { display: "none" }, 0); S.D.tl.set(S.el, { display: "inline" }, S.t0); S.D.tl.set(S.el, { display: "none" }, S.t1); });

softCuts();
