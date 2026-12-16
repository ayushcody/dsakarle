// s10 "Lamps on" (recap + self-test + your turn): dusk over the library, the lamps come on. Three recap lines; the two
// tool cards come back out of Tara's satchel. Self-test (the lesson's shape: key 6 sits in bucket 1): the key 6 ticket
// hangs over the machine through the pause; on the answer the gears turn, "6 % 5 = 1", and 6 lands in bucket 1.
// End card: "Your turn." with the Stage track (Put & get), like the site's handoff button.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, pill, text, card, beam, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic, backdrop, sunDisc } from "./cine.js";
import { shelfField, hashMachine, bucketCase, satchel, ticket, lampPost } from "./library.js";
import D from "./data.js";

const LINES = ["Jumping by number is instant.", "A hash function turns a key into that number.", "Search one small bucket: O(1) on average."];
const TOOLS = ["Jump by number", "Title → number"];

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 26, fogFar: 130 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Hash maps");
  const field = shelfField(W, { seed: 25, rows: 30, z0: -8, c0: 50 });
  const bd = backdrop(W, { village: false, clouds: 4 });
  const sun = sunDisc(W);
  const lamps = [...Array(8)].map(() => lampPost(W));
  const tara = mkTara(W), arjun = mkArjun(W);
  const bag = satchel(W);
  const cards = TOOLS.map(() => card(W, { edge: P.coral }));
  const cardL = TOOLS.map((s, i) => pill(W, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coral};margin-right:12px">${i + 1}</span>${s}`, { size: 46, weight: 650, color: P.ink }));
  const lines = LINES.map((s, i) => tag(W, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coral};margin-right:22px">${i + 1}</span>${s}`, { size: 48, weight: 600, color: P.ink, style: `background:${theme === "dark" ? "rgba(18,17,16,.78)" : "rgba(250,250,249,.88)"};padding:8px 22px;border-radius:14px` }));
  // self-test station (to the right)
  const QX = 24;
  const bc = bucketCase(W, { width: 5.0, tileW: 1.3, tileSize: 56 });
  const mach = hashMachine(W);
  const tk = ticket(W, { size: 80 });
  const ray = beam(W, P.found, { r: 0.05 });
  const qEl = tag(W, "", { size: 40 }), ansEl = tag(W, "", { size: 40 });
  const end = tag(W, `<div style="text-align:center;background:${theme === "dark" ? "rgba(18,17,16,.95)" : "rgba(250,250,249,.97)"};border-radius:30px;padding:40px 80px;box-shadow:0 30px 80px rgba(0,0,0,.3)"><div style="font-size:120px;font-weight:700;letter-spacing:-0.03em;color:${P.coralInk}">Your turn.</div>
    <div style="font-size:52px;color:${P.ink2};margin-top:12px">Step through it yourself</div>
    <div style="display:inline-block;margin-top:26px;padding:14px 36px;border-radius:999px;background:${P.coral};color:#fff;font-size:46px;font-weight:650">▶ Stage: Put &amp; get</div></div>`, { size: 40 });
  const mark = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:44px;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 40 });

  const l = [c("l1", 4), c("l2", 7), c("l3", 11)], test = c("test", 16), pause = c("pause", 21), answer = c("answer", 26), turn = c("turn", 30);
  const cam = camRig([
    { t: 0, pos: [-1.5, 3.2, 13.5], look: [0, 1.6, -3] },
    { t: 0.5, pos: [-0.5, 2.6, 11.5], look: [0, 1.2, -1], d: Math.max(2, test - 1.5) },
    { cut: true, t: test - 0.6, pos: [QX - 1.2, 3.3, 15.8], look: [QX - 1.0, 2.4, 0]},
    { t: turn - 0.3, pos: [QX - 1.2, 4.0, 18.0], look: [QX - 1.0, 2.4, 0], d: 2.4 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = 0.6 + 0.4 * ramp(t, 0, 8, E.inOutSine);
    W.mood({ sun: dusk, aperture: 0.0008, bloom: 0.6 });
    bd.set(t, { cloudFade: 0.6 }); field.set({ dim: 0.45 });
    sun.set({ k: dusk * 0.9, x: -20, y: 6, z: -80 });
    lamps.forEach((lp, i) => lp.set({ x: (i % 4) * 4.2 - 6.3 + (i >= 4 ? QX - 2 : 0), z: -1.4 - (i % 2) * 0.5, k: ramp(t, 0.6 + i * 0.25, 1.2) }));
    // recap: Tara and Arjun under the lamps; the tool cards rise out of the satchel
    tara.set({ x: -2.2, z: 1.6, face: 1, fade: 1, refDist: 9, nameOp: win(t, 0.3, test - 0.6, 0.3) });
    arjun.set({ x: 2.2, z: 1.6, face: -1, fade: 1, refDist: 9, nameOp: win(t, 0.3, test - 0.6, 0.3) });
    bag.set({ x: -1.3, z: 1.75, s: 0.55, open: win(t, 0.5, test, 0.3), fade: 1 });
    const m = bag.mouth();
    TOOLS.forEach((_, i) => {
      const k = ramp(t, l[i] - 0.3, 0.9, E.outBack);
      const x = lerp(m[0], i === 0 ? -3.6 : 3.2, k), y = lerp(m[1], 2.3, k), z = lerp(m[2], 0.4, k);
      cards[i].set({ x, y, z, w: 2.6 * lerp(0.3, 1, k), h: 0.8 * lerp(0.3, 1, k), d: 0.06, fade: clamp(k * 3) * (1 - ramp(t, test - 0.6, 0.4)) });
      pin(W, cardL[i], [x, y, z + 0.05], k * (1 - ramp(t, test - 0.6, 0.4)), { refDist: 10 });
    });
    lines.forEach((el, i) => hud(el, 96, 160 + i * 84, win(t, l[i], test - 0.5, 0.4)));

    // self-test: key 6 waits over the machine through the pause; then 6 % 5 = 1
    const MX = QX - 4.4, BX = QX - 0.6;
    mach.set(t, { x: MX, z: 0.9, ry: 0.25, spin: 0.03 * t + 2.5 * ramp(t, answer, 1.0, E.inOutSine), display: t > answer + 0.9 ? "→ 1" : "", dispOp: ramp(t, answer + 0.9, 0.3), glow: win(t, answer, answer + 1.6, 0.3), refDist: 10 });
    const view = { buckets: [[], t > answer + 1.4 ? [{ key: 6, label: "6" }] : [], [], [], []], marks: t > answer + 1.4 ? [{ bucket: 1, slot: 0, role: "found" }] : t > answer + 0.9 ? [{ bucket: 1, role: "focus" }] : [] };
    bc.set(t, { x: BX, view, appear: { "1:0": answer + 1.4 }, from: mach.slot(), roleK: 1, refDist: 13, tileRef: 12 });
    const hp = mach.hopper(), dk = ramp(t, answer, 0.6, E.in);
    tk.set({ scale: 1.3, x: hp[0], y: hp[1] + 0.7 - dk * 0.6 + (t < answer ? 0.08 * Math.sin(t * 2.4) : 0), z: hp[2], value: "6", fade: win(t, test + 0.4, answer + 0.6, 0.3), labelOp: win(t, test + 0.4, answer + 0.5, 0.3), refDist: 9, dy: 0.45 });
    const sl = mach.slot(), by = bc.bucketY(1), rk = ramp(t, answer + 0.9, 0.5, E.out);
    ray.set({ x0: sl[0] + 0.1, x1: lerp(sl[0] + 0.1, by[0] - 0.9, rk), y: lerp(sl[1], by[1], rk), z: 0.6, fade: rk * (1 - ramp(t, turn, 0.5)) });
    text(qEl, `<div style="text-align:center;background:${P.raised};border:2px solid ${P.rule};border-radius:18px;padding:14px 36px"><div style="font-size:30px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">Self-test · key % 5</div><div style="font-size:56px;font-weight:650;color:${P.ink};margin-top:4px">Which bucket does key 6 go in?</div><div style="font-size:40px;color:${P.ink2};margin-top:4px;opacity:${win(t, pause, answer, 0.3).toFixed(2)}">pause and work it out</div></div>`);
    hud(qEl, 960, 830, win(t, test + 0.3, answer + 0.8, 0.4), { ax: -50, ay: 0 });
    text(ansEl, `<div style="background:${P.raised};border:3px solid ${P.found};border-radius:18px;padding:12px 36px;font-family:'JetBrains Mono',monospace;font-size:64px;font-weight:700;color:${P.ink}">6 % 5 = <span style="color:${P.foundInk}">1</span></div>`);
    hud(ansEl, 960, 880, win(t, answer + 0.9, turn, 0.3), { ax: -50, ay: 0 });
    const endK = ramp(t, turn, 0.7);
    hud(end, 960, 520, endK, { ax: -50, ay: -50, scale: lerp(0.94, 1, ramp(t, turn, 0.7, E.out)) });
    hud(mark, 1824, 1010, endK, { ax: -100, ay: -100 });
  }
  return { W, frame: frame_ };
}
