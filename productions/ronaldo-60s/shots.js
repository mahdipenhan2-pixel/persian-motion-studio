/* LIFEMOTION - "What if you were born as Cristiano Ronaldo?" (60 s test).
   Flat cartoon scenes in the reference style: NFP characters (C3) acting inside drawn sets, pop labels, notes.
   Set images come from the Timeline (copied to assets/timeline/<asset id>.jpg by the Timeline bridge). */
const FX = K.fx, C = K.cine;
const IMG = (id) => ({ layers: [{ depth: 0.25, svg: `<image href="assets/timeline/${id}.jpg" x="-96" y="-54" width="2112" height="1188" preserveAspectRatio="xMidYMid slice"/>` }] });
const at = (sid, f) => [sid, f];

D.shot({ id: "stadium", a: 0, b: at("s4", 0), bg: IMG("night-stadium-pitch-level"), cam: { from: [0, 20, 0.04], to: [0, 0, 0.16] },
  build(S) {
    C.fog(S, { y: 820, seed: 7 });
    K.film.cast(S, "you-stadium");
    S.layer(FX.label("lb-you", "YOU", 1180, 330), 1.1); S.pop("lb-you", S.at(0.22), 0.35);
    S.layer(C.look("night"), 0);
  } });

D.shot({ id: "home", a: at("s4", 0), b: at("s5", 0), bg: K.bg.livingRoom(), cam: { from: [0, 0, 0.05], to: [-40, 0, 0.14] },
  build(S) {
    K.film.cast(S, "sister-home"); K.film.cast(S, "brother-home"); K.film.cast(S, "mum-home"); K.film.cast(S, "kid-home");
    S.layer(FX.label("lb-mum", "MUM", 780, 380), 1.1); S.pop("lb-mum", S.at(0.55), 0.35);
    S.layer(FX.label("lb-you4", "YOU", 1280, 560, { size: 46 }), 1.1); S.pop("lb-you4", S.at(0.62), 0.35);
    S.layer(FX.label("lb-four", "YOUNGEST OF FOUR", 1300, 220, { rot: 2 }), 1.1); S.pop("lb-four", S.at(0.72), 0.35);
    S.layer(C.look("home"), 0);
    S.layer(C.key(620, 420, 520, 300, "#ffcf8a", 0.3), 0);
  } });

D.shot({ id: "street", a: at("s5", 0), b: at("s6", 0), bg: IMG("madeira-cobblestone-street"), cam: { from: [-30, 0, 0.04], to: [30, 0, 0.12] },
  build(S) {
    K.film.cast(S, "dad-street"); K.film.cast(S, "kid-street");
    S.layer(FX.label("lb-dad", "DAD", 560, 330), 1.1); S.pop("lb-dad", S.at(0.25), 0.35);
    S.layer(FX.label("lb-age8", "AGE 8", 1330, 470), 1.1); S.pop("lb-age8", S.at(0.6), 0.35);
    S.layer(C.look("dusk"), 0);
  } });

D.shot({ id: "dorm", a: at("s6", 0), b: at("s7", 0), bg: IMG("academy-dorm-night"), cam: { from: [0, 0, 0.06], to: [0, 0, 0.16] },
  build(S) {
    K.film.cast(S, "teen-dorm"); K.film.cast(S, "boy-a-dorm"); K.film.cast(S, "boy-b-dorm");
    S.layer(FX.label("lb-age12", "AGE 12", 960, 330), 1.1); S.pop("lb-age12", S.at(0.2), 0.35);
    S.layer(FX.label("lb-lisbon", "LISBON", 1560, 200, { size: 40, rot: 0 }), 1.1); S.pop("lb-lisbon", S.at(0.1), 0.3);
    S.layer(C.look("night"), 0);
  } });

D.shot({ id: "training", a: at("s7", 0), b: at("s8", 0), bg: IMG("training-pitch-dusk"), cam: { from: [40, 0, 0.04], to: [-40, 0, 0.12] },
  build(S) {
    K.film.cast(S, "teen-training");
    S.layer(FX.note("nt-train", ["earlier.", "later.", "every day."], 1450, 330), 1.05);
    S.fadeIn("nt-train", S.at(0.35), 0.3); S.wipe("nt-train", S.at(0.4), 1.6);
    S.layer(C.look("dusk"), 0);
  } });

D.shot({ id: "united", a: at("s8", 0), b: at("s9", 0), bg: IMG("night-stadium-pitch-level"), cam: { from: [0, 0, 0.05], to: [0, -10, 0.15] },
  build(S) {
    K.film.cast(S, "pro-united");
    S.layer(FX.label("lb-age18", "AGE 18", 1260, 330), 1.1); S.pop("lb-age18", S.at(0.25), 0.35);
    S.layer(C.look("night"), 0);
  } });

D.shot({ id: "tunnel", a: at("s9", 0), b: at("s10", 0), bg: IMG("stadium-tunnel"), cam: { from: [0, 0, 0.04], to: [0, 0, 0.2] },
  build(S) {
    K.film.cast(S, "you-tunnel");
    S.layer(C.look("night"), 0);
  } });

D.shot({ id: "final", a: at("s10", 0), b: "end", bg: IMG("night-stadium-pitch-level"), cam: { from: [0, 0, 0.08], to: [0, -20, 0.22] },
  build(S) {
    C.fog(S, { y: 820, seed: 9 });
    K.film.cast(S, "you-final");
    S.layer(FX.label("lb-goal", "GOAL!", 960, 250, { size: 96, bg: "#ffd23f" }), 1.1); S.pop("lb-goal", S.at(0.72), 0.4);
    S.layer(C.look("night"), 0);
  } });
