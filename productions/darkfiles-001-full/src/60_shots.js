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
