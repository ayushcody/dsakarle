// s05 "One group" (frames 17-20), the SIGNATURE: last pair 5-4: find(5) = 5 (17-18), find(4) = 0, 5 hangs under 0 (19),
// one group (20). Then "everyone points home": the camera cranes up over root 0; from every village a lantern bead runs
// up its arrow into 0 (left to right, so they land one after another), each village turns green as its light leaves
// and 0 blooms as the last one lands; the groups strip under it reads the trace's counts 6 5 4 3 2 1. Cost card. Tara.
import { setup, member, talk, camRig, win, ramp, clamp, lerp, E, dock, ruleHtml, costHtml, lineHtml, mono, bead, D, LAST } from "./gk.js";
import { pic, fpAt, CAM } from "./uf.js";

const KIDS = LAST.arrows.map(([a]) => a).sort((x, y) => LAST.pos[x][0] - LAST.pos[y][0]);
const ROOT = LAST.arrows[0][1];
const COUNTS = D.frames.map((f) => f.vars.components).filter((v, i, a) => i === 0 || v !== a[i - 1]);

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 41 });
  const X = pic(W), tara = member(W, "Tara"), rule = dock(W), cost = dock(W), strip = dock(W);
  const beads = KIDS.map(() => bead(W, P.amber));
  const K = [[0, 16], [c("f17"), 17], [c("f18"), 18], [c("f19"), 19], [c("f20"), 20]];
  const tg = c("home", 6), go = (j) => tg + 0.3 + 0.45 * j, land = (j) => go(j) + 0.9, tEnd = land(KIDS.length - 1);
  const [rx, rz] = X.posAt(20, ROOT);
  const cam = camRig([
    { t: 0, pos: [0, 11.8, 13.6], look: [0, 0, 1.2] },
    { t: 0.3, ...CAM, d: 3 },
    { t: tg - 0.4, pos: [rx, 15.6, rz + 8.6], look: [rx, 0, rz + 1.6], d: 3.2 },
    { t: c("tara", 16) - 0.6, pos: [-0.5, 10.2, 13.2], look: [-0.4, 0.4, 0.9], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const gold = ramp(t, tg - 0.4, 3, E.inOut);
    W.mood({ sun: 0.5 + 0.45 * gold, aperture: 0.0004, bloom: 0.45 + 0.2 * gold }); bd.set(t, { cloudFade: 0.7 });
    const fp = fpAt(t, K), sig = t >= tg;
    const F = X.set(t, fp, { rowOp: 1 - ramp(t, tg, 0.5), cntOp: 1, glow: 0.1 + 0.5 * gold,
      node: (i) => { if (!sig) return {}; if (i === ROOT) { const b = ramp(t, tEnd, 0.6, E.outBack); return { tint: P.found, tintK: 0.85, halo: 0.6 + 0.6 * b * (1 - 0.4 * ramp(t, tEnd + 0.8, 0.6)), haloColor: P.found, lift: 0.3 * Math.sin(Math.PI * clamp((t - tEnd) / 0.6)) }; }
        const j = KIDS.indexOf(i), b = ramp(t, go(j), 0.5); return { tint: P.found, tintK: lerp(0.2, 0.8, b), halo: 0.5 * b, haloColor: P.found }; },
      arrow: (a) => { if (!sig) return {}; const j = KIDS.indexOf(a); return { color: P.found, glow: 0.4 * ramp(t, go(j), 0.4) }; } });
    KIDS.forEach((a, j) => { const u = E.inOut(clamp((t - go(j)) / 0.9)), on = sig && t >= go(j) && t <= land(j) + 0.15 ? 1 : 0, [ax, az] = X.posAt(20, a);
      beads[j].set(on ? { x: lerp(ax, rx, u), z: lerp(az, rz, u) } : null, on); });
    rule.set(ruleHtml(P, F.at), 960, 120, win(t, 0.2, c("cost") - 0.2, 0.3), { ay: 0 });
    cost.set(costHtml(P), 960, 120, win(t, c("cost"), 1e9, 0.35), { ay: 0 });
    const shown = Math.min(COUNTS.length, 1 + Math.floor(Math.max(0, t - tg) / 0.35));
    strip.set(lineHtml(P, `groups ${COUNTS.slice(0, shown).map((v, i) => mono(String(v), i === COUNTS.length - 1 ? P.foundInk : P.ink, 60)).join(` <span style="color:${P.ink3}">→</span> `)}`, P.found), 960, 1045, win(t, tg, c("tara") - 0.8, 0.35), { ay: -100 });
    tara.set({ x: -4.4, z: 4.2, face: 1, scale: 1.4, fade: ramp(t, c("tara") - 1.4, 0.5), nameOp: win(t, c("tara") - 0.8, 1e9, 0.3), hop: talk(t, c("tara"), DUR) });
  }
  return { W, frame };
}
