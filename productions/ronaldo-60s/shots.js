/* LIFEMOTION - Ronaldo 60s test. One neutral base shot under the whole film; the pictures come from the Timeline
   (stills with Ken Burns, maps, graphics, later the Veo clips). No real person is drawn by the kit. */
const C = K.cine;
D.shot({ id: "base", a: 0, b: "end", bg: K.bg.studio(), cam: { from: [0, 0, 0.02], to: [0, 0, 0.08] },
  build(S) {
    S.layer(C.look("studio"), 0);
  } });
