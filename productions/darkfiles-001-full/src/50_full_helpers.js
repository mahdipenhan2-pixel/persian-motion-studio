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
const R2 = /*R2*/;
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
/*SCENES*/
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
