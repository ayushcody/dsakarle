// s01 "How does undo know?" (hook.question): at the canteen laptop Tara types a word, deletes a line, pastes a song
// (code/examples.json undo). Each edit pops out of the screen as a slab onto a pile. Ctrl+Z sends the top slab back
// into the screen, twice: paste first, then delete. Tara asks how. The slow idea (search a long history) is shown as a
// long row scanned by a beam, then the title card: Stacks.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, tile, tara, THREE } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { canteen, noLantern } from "./world.js";
import { paperTile } from "./stackpic.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Stacks");
  const bd = backdrop(W, { z: -9 });
  const TX = 1.8, TZ = 0.6;
  const cant = canteen(W, { tableX: TX, tableZ: TZ });
  const ta = noLantern(tara(W));
  const EDITS = D.undo;                                 // type a word, delete a line, paste a song
  const SW = 1.35, SH = 0.26, PX = TX + 1.5, PY = 0.55, PZ = TZ + 0.1;
  const edits = EDITS.map((s) => paperTile(W, s, { w: SW, h: SH, d: 0.7, font: "sans", size: 52, weight: 650 }));
  const HN = 16, hist = [...Array(HN)].map(() => paperTile(W, null, { w: 0.34, h: 0.12, d: 0.5 }));
  const beamMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(P.coral), transparent: true, depthWrite: false });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.8), beamMat); W.scene.add(beam);
  const key = tag(W, "", { size: 40 });
  const title = tag(W, `<div style="text-align:center;background:${theme === "dark" ? "rgba(18,17,16,.78)" : "rgba(250,250,249,.86)"};border-radius:26px;padding:18px 60px 10px;box-shadow:0 18px 50px rgba(0,0,0,.18)"><div style="font-size:40px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:${P.ink2}">a pile you only touch at the top</div><div style="font-family:Fraunces,Georgia,serif;font-size:120px;font-weight:600;letter-spacing:-0.02em;color:${P.ink};text-shadow:0 2px 24px ${theme === "dark" ? "rgba(0,0,0,.6)" : "rgba(255,255,255,.7)"}">Stacks</div></div>`, { size: 40 });
  const slowL = tag(W, "", { size: 40 });

  const scr = () => cant.screen();
  const made = [c("type", 3), c("del", 4.5), c("paste", 6)];
  const undo = [c("z1", 9), c("z2", 12)];
  const cam = camRig([
    { t: 0, pos: [TX + 0.55, 1.75, TZ + 3.6], look: [TX + 0.45, 1.05, TZ] },
    { t: 0.2, pos: [TX + 0.6, 1.85, TZ + 4.3], look: [TX + 0.45, 1.05, TZ], d: 9 },
    { t: c("tara", 14) - 0.5, pos: [TX - 0.3, 1.9, TZ + 4.4], look: [TX - 0.5, 1.15, TZ], d: 1.8 },
    { t: c("list", 20) - 0.4, pos: [-0.6, 2.5, 4.4], look: [-0.6, 0.95, -1.25], d: 2.2 },
    { t: c("title", 30) - 0.6, pos: [0.8, 3.0, 10.5], look: [0.6, 2.0, 0], d: 2.6 },
  ]);
  const rowX = (i) => -0.6 + (i - 7.5) * 0.4;

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.2, aperture: t < c("list", 1e9) ? 0.0018 : 0.0008, bloom: 0.4 });
    bd.set(t, { dark: 0, glow: 0 });
    cant.set(t, { glow: 0.08, screen: 1 });
    const typing = t < undo[1] + 0.6 ? Math.abs(Math.sin(t * 9)) * 0.03 : 0;
    ta.set({ x: TX - 0.95, z: TZ + 0.2, scale: 1.7, hop: typing + 0.08 * Math.max(0, Math.sin((t - c("tara", 1e9)) * 5)) * win(t, c("tara", 1e9), c("tara", 1e9) + 2), fade: 1, glow: 0, refDist: 4, nameOp: win(t, 0.3, c("list", 1e9)) });

    // edits fly out of the screen onto the pile; Ctrl+Z sends the top one back into the screen
    const s0 = scr();
    let topI = -1;
    EDITS.forEach((_, i) => { const back = i === 2 ? ramp(t, undo[0], 0.8) : i === 1 ? ramp(t, undo[1], 0.8) : 0; if (ramp(t, made[i] - 0.1, 0.7) > 0 && back === 0) topI = i; });
    EDITS.forEach((_, i) => {
      const k = ramp(t, made[i] - 0.1, 0.7, E.out);
      const back = i === 2 ? ramp(t, undo[0], 0.8, E.inOut) : i === 1 ? ramp(t, undo[1], 0.8, E.inOut) : 0;
      const tx = PX, ty = PY + i * (SH + 0.05);
      let x = lerp(s0.x, tx, k), y = lerp(s0.y, ty, k) + Math.sin(Math.PI * k) * 0.35, z = lerp(s0.z, PZ, k);
      x = lerp(x, s0.x, back); y = lerp(y, s0.y, back) + Math.sin(Math.PI * back) * 0.4; z = lerp(z, s0.z, back);
      const on = k > 0 && back < 1;
      const hot = i === topI;
      edits[i].set({ x, y: y + 0.02 * Math.sin(t * 2 + i), z, scale: lerp(0.3, 1, k) * lerp(1, 0.3, back), fade: on ? Math.min(1, k * 2) * (1 - back) * (1 - ramp(t, c("list", 1e9) - 0.4, 0.5)) : 0,
        tint: P.coral, tintK: hot ? 0.22 : 0, edge: hot ? P.coral : P.edge, refDist: 3.4 });
    });
    // the Ctrl+Z key (bottom right), pressed on each undo
    const press = Math.max(...undo.map((u) => Math.sin(Math.PI * clamp((t - u + 0.15) / 0.35))));
    text(key, `<div style="display:flex;gap:12px;transform:translateY(${(8 * press).toFixed(1)}px)">${["Ctrl", "Z"].map((k) => `<div style="min-width:120px;padding:18px 26px;border-radius:16px;background:${P.raised};border:3px solid ${press > 0.2 ? P.coral : P.edge};box-shadow:0 ${(10 - 8 * press).toFixed(0)}px 0 ${P.edge};font-family:'JetBrains Mono',monospace;font-size:56px;font-weight:700;text-align:center;color:${press > 0.2 ? P.coralInk : P.ink}">${k}</div>`).join("")}</div>`);
    hud(key, 960, 900, win(t, undo[0] - 0.8, c("tara", 1e9) + 1.2, 0.3), { ax: -50, ay: -50 });

    // the slow idea: a long history row, scanned by a beam, getting longer
    const rk = win(t, c("list", 1e9) - 0.2, c("title", 1e9) - 0.4, 0.4), grow = ramp(t, c("slower", 1e9), 2.5);
    const shown = Math.round(lerp(8, HN, grow));
    hist.forEach((h, i) => h.set({ x: rowX(i), y: 0.98, z: -1.25, fade: rk * (i < shown ? ramp(t, c("list", 1e9) + i * 0.06, 0.3) : 0), tint: P.ink3, tintK: 0.15, refDist: 8 }));
    const scan = (t - c("search", 1e9)) / 2.2, sx = rowX(0) + (((scan % 1) + 1) % 1) * (rowX(shown - 1) - rowX(0));
    beam.visible = rk > 0.02 && t > c("search", 1e9) && t < c("instant", 1e9); beam.position.set(sx, 1.25, -1.25); beamMat.opacity = 0.55 * rk;
    text(slowL, `<div style="background:${P.raised};border:2px solid ${P.rule};border-radius:16px;padding:12px 32px;font-size:52px;font-weight:600;color:${P.ink}">search the whole history? <span style="color:${P.error}">slow</span></div>`);
    hud(slowL, 960, 880, win(t, c("search", 1e9), c("title", 1e9) - 0.4, 0.3), { ax: -50, ay: -50 });
    hud(title, 960, 190, win(t, c("title", 1e9), 1e9, 0.6), { ax: -50, ay: 0, scale: lerp(0.95, 1, ramp(t, c("title", 1e9), 1.5, E.out)) });
  }
  return { W, frame: frame_ };
}
