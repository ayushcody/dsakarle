// s02 "Two hands" (frame 0): on "As a string" the entry's characters drop from the board onto the wooden shelf of letter
// tiles (indexes 0-8, the space drawn as ␣). Tara's teal hand flies to index 0 (left), Arjun's indigo hand to index 8
// (right). The Stage's three rules appear as they are named, in the Stage's own words (anchors skip / compare / match).
import { camRig, card } from "./lib.js";
import { noticeBoard, bunting } from "./tiles.js";
import { setup, rig, varsCard, F, N, E, ramp, tag, hud, text, clamp, pin } from "./str.js";
import { BZ, HEAD } from "./s01.js";
import D from "./data.js";

const RULES = [["skip", "skip"], ["compare", "compare"], ["match", "match"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx, { bunting: false });
  const nb = noticeBoard(W, { w: 10, h: 4.8, base: 1.0 });
  const flags = bunting(W, [-5.4, 7.15, BZ + 0.5], [5.4, 7.15, BZ + 0.5], { n: 13, sag: 0.5 });
  const paper = "#FFFDF7";
  const poster = card(W, { color: paper }), entry = card(W, { color: paper });
  const r = rig(W);
  const vars = tag(W, "", { size: 40 });
  const head = tag(W, HEAD(P), { size: 72 }), ent = tag(W, "", { size: 120, weight: 700, color: "#1C1917" });
  const chips = RULES.map(() => tag(W, "", { size: 40 }));
  const cam = camRig([
    { t: 0, pos: [-0.8, 3.6, 12.6], look: [-0.6, 2.7, BZ + 0.6] },
    { t: 0.2, pos: [0, 4.2, 17.4], look: [0, 2.2, 0], d: c("list", 2) + 1.8 },
    { t: c("skip", 9) - 0.4, pos: [0, 4.6, 18.2], look: [0, 2.0, 0], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t);
    flags.set(t);
    nb.set({ z: BZ });
    const off = 1 - ramp(t, c("list", 1e9), 0.8);
    poster.set({ x: 0, y: 4.55, z: BZ + 0.16, w: 5.6, h: 1.6, d: 0.04, rz: -0.01 });
    entry.set({ x: 0, y: 2.55, z: BZ + 0.16, w: 6.2, h: 1.7, d: 0.04, rz: 0.012, fade: off });
    pin(W, head, [0, 4.55, BZ + 0.2], 1, { refDist: 9 });
    text(ent, D.text); pin(W, ent, [0, 2.55, BZ + 0.2], off, { refDist: 9 });
    // the tiles drop in one after another from the board
    const dk = D.cells.map((_, i) => ramp(t, c("list", 1e9) + 0.1 + i * 0.12, 0.7, E.outBack));
    r.set(t, 0, { tileFade: dk.map((k) => clamp(k * 2)), dy: dk.map((k) => 2.6 * (1 - k)), shelfFade: ramp(t, c("list", 1e9), 0.5),
      idxOp: ramp(t, c("nine", 1e9), 0.5), handL: ramp(t, c("left", 1e9) - 0.2, 0.8, E.outBack), handR: ramp(t, c("right", 1e9) - 0.2, 0.8, E.outBack),
      cast: ramp(t, c("list", 1e9) + 0.6, 0.6), nameOp: ramp(t, c("left", 1e9), 0.5) });
    text(vars, varsCard(P, F[0]));
    hud(vars, 1860, 150, ramp(t, c("right", 1e9) + 0.6, 0.4), { ax: -100 });
    RULES.forEach(([cueName, anchor], i) => {
      text(chips[i], `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:16px;padding:10px 22px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:44px;width:560px;white-space:normal;text-align:center;font-weight:650;color:${P.ink};line-height:1.15">
        <span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${i + 1}</span>&nbsp; ${D.anchors[anchor]}</div>`);
      const k = ramp(t, c(cueName, 1e9) - 0.1, 0.45, E.out);
      hud(chips[i], 960 + (i - 1) * 600, 1010, k, { ax: -50, ay: -100, scale: 0.96 + 0.04 * k });
    });
    void N;
  }
  return { W, frame };
}
