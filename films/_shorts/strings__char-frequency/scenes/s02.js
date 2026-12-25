// s02 "Count, then spend" (frames 0-1): the two words drop from the board onto the two shelves (s at the back, t at the
// front), the five empty trays of the count table fade in between them, numbered by bucket. The Stage's rules appear as
// named, in the Stage's own words (anchors lengths / init / count / check).
import { camRig, card } from "./lib.js";
import { noticeBoard, bunting } from "./tiles.js";
import { setup, rig, fposAt, ruleCard, ZS, ZT, E, ramp, win, tag, hud, text, clamp, pin } from "./ana.js";
import { BZ, HEAD, WORDS } from "./s01.js";
import D from "./data.js";

const RULES = ["lengths", "init", "count", "check"];
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx, { bunting: false });
  const nb = noticeBoard(W, { w: 10, h: 4.8, base: 1.0 });
  const flags = bunting(W, [-5.4, 7.15, BZ + 0.5], [5.4, 7.15, BZ + 0.5], { n: 13, sag: 0.5 });
  const paper = "#FFFDF7";
  const poster = card(W, { color: paper }), entry = card(W, { color: paper });
  const head = tag(W, HEAD, { size: 72 }), ent = tag(W, WORDS(1), { size: 112 });
  const r = rig(W);
  const rule = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-0.8, 3.6, BZ + 15.2], look: [-0.6, 2.7, BZ + 0.6] },
    { t: 0.2, pos: [0, 9.4, 15.4], look: [0, 0.6, -1.0], d: c("seven", 2) + 1.6 },
    { t: c("count", 14) - 0.4, pos: [0.0, 12.4, 18.8], look: [0.0, 0.3, -0.2], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t);
    flags.set(t);
    nb.set({ z: BZ });
    const off = 1 - ramp(t, c("seven", 1e9) - 0.3, 0.8);
    poster.set({ x: 0, y: 4.55, z: BZ + 0.16, w: 5.6, h: 1.6, d: 0.04, rz: -0.01 });
    entry.set({ x: 0, y: 2.55, z: BZ + 0.16, w: 8.6, h: 1.7, d: 0.04, rz: 0.012, fade: off });
    pin(W, head, [0, 4.55, BZ + 0.2], 1, { refDist: 9 });
    pin(W, ent, [0, 2.55, BZ + 0.2], off, { refDist: 9 });
    // the letters drop onto their shelves one after another; the trays fade in on "empty count table"
    const drop = (z0) => [...D.s].map((_, i) => ramp(t, c("seven", 1e9) + z0 + i * 0.1, 0.7, E.outBack));
    const ds = drop(0), dt = drop(0.4);
    const fp = fposAt(t, [[0, 0], [c("init"), 1]], 0.6);
    r.set(t, fp, {
      s: { tileFade: ds.map((k) => clamp(k * 2)), dy: ds.map((k) => 2.6 * (1 - k)), shelfFade: ramp(t, c("seven", 1e9) - 0.3, 0.5) },
      t: { tileFade: dt.map((k) => clamp(k * 2)), dy: dt.map((k) => 2.6 * (1 - k)), shelfFade: ramp(t, c("seven", 1e9) - 0.3, 0.5) },
      trays: ramp(t, c("init", 1e9) - 0.2, 0.7), cast: ramp(t, c("seven", 1e9) + 0.8, 0.6), nameOp: ramp(t, c("count", 1e9), 0.5),
    });
    // the rule card shows each rule as it is named (the Stage's words)
    const cur = RULES.reduce((a, k) => (t >= c(k) - 0.1 ? k : a), null);
    text(rule, cur ? ruleCard(P, cur) : "");
    hud(rule, 960, 120, cur ? win(t, c("lengths") - 0.1, 1e9, 0.3) : 0, { ax: -50 });
  }
  return { W, frame };
}
