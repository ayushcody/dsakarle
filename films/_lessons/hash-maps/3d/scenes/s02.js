// s02 "What you need first": two tools in Tara's satchel.
//  1 the arrays film's locker corridor: one cut lands on locker 7,342 (instant jump by number)
//  2 the little arithmetic machine: "Kite Journey" goes in, 2,607 comes out; again, 2,607 again (code/examples.json)
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, pill, text, card, tara as mkTara } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { lockers, hashMachine, satchel, book, ticket } from "./library.js";
import D from "./data.js";

const fmt = (n) => n.toLocaleString("en-US");

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 24, fogFar: 110 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Hash maps");
  const bd = backdrop(W, { clouds: 5 });
  const lk = lockers(W);
  const tara = mkTara(W);
  const bag = satchel(W);
  const mach = hashMachine(W);
  const bk = book(W, D.other, { color: P.indigo });
  const tk = ticket(W);
  const TOOLS = ["Jump by number", "Title → number"];
  const cards = TOOLS.map(() => card(W, { edge: P.coral }));
  const cardL = TOOLS.map((s, i) => pill(W, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coral};margin-right:12px">${i + 1}</span>${s}`, { size: 46, weight: 650, color: P.ink }));
  const callback = tag(W, "", { size: 40 });
  const same = tag(W, "", { size: 40 });
  const name = tag(W, "", { size: 40 });

  // the jump to the locker is a cut (the corridor used to scroll thousands of lockers in 1.6 s and back in 1.1 s: its
  // doors strobed into warping lines); the door (locker 0) starts just right of Tara
  const jump = c("locker", 6), stop = jump + 1.6, home = c("instant", stop + 4);
  const cx = (t) => (t >= stop - 0.4 && t < home - 1.5 ? D.locker * 0.62 : 1.6); // cut on the number, after the push-in has settled
  const TX = -2.6, TZ = 1.6; // Tara's spot at the door, in locker-0 space (scrolls with the corridor)
  const MX = 3.2, MZ = 1.6;    // the machine, after the corridor has gone
  const tb = c("title", 28), drop = c("drop", tb + 3), again = c("again", drop + 5), hf = c("hash", again + 4);

  const cam = camRig([
    { t: 0, pos: [-1.0, 1.7, 7.2], look: [-0.6, 1.0, 0.6] },
    { t: jump - 0.3, pos: [0.0, 1.6, 6.6], look: [0, 1.15, 0.3], d: 0.8 },
    { t: home - 1.5, pos: [-1.4, 1.7, 7.4], look: [-1.0, 0.9, 1.0], d: 1.4 },
    { t: tb - 0.5, pos: [1.4, 2.1, 9.2], look: [1.6, 1.1, 1.4], d: 2.0 },
    { t: drop + 0.6, pos: [2.6, 1.8, 7.0], look: [2.9, 1.2, 1.5], d: 1.8 },
    { t: hf - 0.3, pos: [1.0, 2.2, 9.6], look: [1.4, 1.0, 1.4], d: 2.2 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.1, aperture: 0.0012, bloom: 0.42 });
    bd.set(t, { cloudFade: 0.75 });
    const X = cx(t), off = 1.6 - X; // how far the door has moved
    const corridor = 1 - ramp(t, tb - 0.4, 0.8);
    lk.set({ cx: X, fade: corridor, hi: D.locker, hiPop: ramp(t, stop - 0.1, 0.5, E.outBack), hiGlow: win(t, stop - 0.1, home - 1.3, 0.3), hiLabelOp: win(t, stop - 0.2, home - 1.4, 0.3), labelOp: win(t, 0.2, 1e9, 0.3), refDist: 7 });
    // Tara and her satchel stand at the door; the machine rolls in once the corridor has gone
    const tx = t < tb ? TX + off : lerp(TX + 1.6 - 1.6, -0.6, ramp(t, tb - 0.4, 0.8)), tz = TZ;
    tara.set({ x: tx, z: tz, face: 1, fade: 1, refDist: 8, nameOp: win(t, 0.2, jump - 0.5, 0.3) + win(t, home - 0.3, tb - 0.4, 0.3) });
    bag.set({ x: tx + 0.75, z: tz + 0.15, s: 0.55, open: win(t, home - 0.3, home + 1.8, 0.3) + win(t, hf + 0.4, hf + 2.6, 0.3), fade: 1 });
    text(callback, `<div style="background:${P.raised};border:2px solid ${P.rule};border-radius:16px;padding:10px 28px;font-size:46px;font-weight:600;color:${P.ink}">remember the lockers?</div>`);
    hud(callback, 960, 140, win(t, c("remember", 2), jump - 0.2, 0.3), { ax: -50, ay: 0 });
    // tool cards fly into the satchel
    const mouth = bag.mouth();
    TOOLS.forEach((_, i) => {
      const t0 = i === 0 ? home + 0.1 : hf + 0.6;
      const show = ramp(t, i === 0 ? home - 0.6 : hf - 0.2, 0.6, E.outBack), into = ramp(t, t0 + 0.8, 0.8, E.inOut);
      const x = lerp(lerp(mouth[0] + 0.2, mouth[0], into), mouth[0], 0), y = lerp(mouth[1] + 1.3, mouth[1] - 0.1, into), z = mouth[2] + 0.2;
      const sc = lerp(1, 0.25, into);
      cards[i].set({ x, y, z, w: 2.4 * sc, h: 0.8 * sc, d: 0.06, fade: show * (1 - ramp(t, t0 + 1.3, 0.25)) });
      pin(W, cardL[i], [x, y, z + 0.05], show * (1 - ramp(t, t0 + 1.2, 0.3)), { refDist: 7, scale: lerp(1, 0.6, into), minPx: 0 });
    });

    // the machine
    const mIn = ramp(t, tb - 0.4, 1.0, E.outBack);
    const hp = mach.hopper();
    const dk = ramp(t, drop, 0.9, E.inOut), dk2 = ramp(t, again, 0.9, E.inOut);
    const busy = win(t, drop + 0.6, drop + 2.0, 0.2) + win(t, again + 0.6, again + 2.0, 0.2);
    mach.set(t, { x: MX, z: MZ, ry: -0.2, s: mIn, fade: clamp(mIn * 2), spin: 2 * ramp(t, drop + 0.6, 1.4) + 2 * ramp(t, again + 0.6, 1.4) + 0.03 * t, display: t > drop + 1.9 ? fmt(D.otherShelf) : t > drop + 0.6 ? "…" : "", dispOp: win(t, drop + 0.6, 1e9, 0.2) * (t > again + 0.4 && t < again + 1.9 ? 0.0 : 1), glow: busy, refDist: 8 });
    const k = t < again - 0.5 ? dk : dk2;
    const sx = MX - 2.0, sy = 1.2;
    bk.set({ x: lerp(sx, hp[0], k), y: lerp(sy, hp[1], k) + Math.sin(Math.PI * k) * 0.8 - (k >= 1 ? 1 : 0), z: lerp(MZ + 0.6, hp[2], k), rz: k * 1.2, s: 0.5,
      fade: win(t, tb + 0.3, drop + 1.0, 0.3) + win(t, again - 0.6, again + 1.0, 0.3), titleOp: win(t, tb + 0.3, drop + 0.7, 0.3) + win(t, again - 0.6, again + 0.7, 0.3), refDist: 7, labelDy: 1.1 });
    const sl = mach.slot();
    const p1 = ramp(t, drop + 1.9, 0.5, E.outBack), p2 = ramp(t, again + 1.9, 0.5, E.outBack);
    const pk = t < again ? p1 : p2;
    tk.set({ x: sl[0] + 0.45 * pk, y: sl[1] + 0.8 * pk, z: sl[2] + 0.3, ry: -0.4, value: fmt(D.otherShelf), fade: win(t, drop + 1.9, again - 0.1, 0.2) + win(t, again + 1.9, 1e9, 0.2), labelOp: win(t, drop + 1.9, again - 0.1, 0.2) + win(t, again + 1.9, hf + 1.5, 0.2), refDist: 7 });
    text(same, `<div style="background:${P.raised};border:2px solid ${P.found};border-radius:16px;padding:10px 28px;font-size:48px;font-weight:650;color:${P.foundInk}">same title → same number</div>`);
    hud(same, 960, 140, win(t, c("every", again + 3), 1e9, 0.3), { ax: -50, ay: 0 });
    text(name, `<div style="background:${P.raised};border:2px solid ${P.coral};border-radius:16px;padding:10px 30px;font-size:56px;font-weight:700;color:${P.coralInk}">hash function</div>`);
    hud(name, 960, 880, win(t, hf, 1e9, 0.3), { ax: -50, ay: 0, scale: lerp(0.9, 1, ramp(t, hf, 0.6, E.outBack)) });
  }
  return { W, frame: frame_ };
}
