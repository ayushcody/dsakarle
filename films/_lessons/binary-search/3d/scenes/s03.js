// s03 "Open it in the middle": the lesson's mental model (mentalModel.metaphor). At the bookstall Tara looks up "monkey"
// in a fat paper dictionary: open in the middle, land on "magnet", the front half is out; again and again, each peek
// throws away half (1 → ½ → ¼ → ⅛). Then the click sentence lands (mentalModel.click).
import { THREE, E, ramp, win, lerp, clamp, camRig, studio, eyebrow, pill, pin, tara as mkTara } from "./lib.js";
import { cinematic } from "./cine.js";
import { station, card2, mono, cap, moodOf, PY } from "./world.js";

const NS = 24; // page sheets in the model book

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }, { floorY: PY }), { fogNear: 30, fogFar: 120 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary search");
  const st = station(W, { cx: -11 });
  const BX = -9.6, BY = 1.25, BZ = 2.0, PW = 1.15, PD = 1.6;
  // a lectern in front of the stall, and the book: two covers and NS sheets hinged on the spine (along z)
  const wood = new THREE.MeshStandardMaterial({ color: new THREE.Color(theme === "dark" ? "#5A4232" : "#7A5A3E"), roughness: 0.8 });
  const lec = new THREE.Mesh(new THREE.BoxGeometry(2.9, BY - 0.05, 2.0), wood); lec.position.set(BX, (BY - 0.05) / 2, BZ); lec.castShadow = lec.receiveShadow = true; W.scene.add(lec);
  const coverM = new THREE.MeshStandardMaterial({ color: new THREE.Color("#7A2E26"), roughness: 0.6 });
  const mkSheet = (m, thick) => { const piv = new THREE.Group(); piv.position.set(BX, BY, BZ); const s = new THREE.Mesh(new THREE.BoxGeometry(PW, thick, PD), m); s.position.x = PW / 2; s.castShadow = true; piv.add(s); W.scene.add(piv); return { piv, s, m }; };
  const covers = [mkSheet(coverM, 0.05), mkSheet(coverM, 0.05)];
  const paper = theme === "dark" ? "#D9CDB5" : "#D8CCB2";
  // printed lines on the pages, so a sheet reads as a page (two columns of text)
  const pcv = document.createElement("canvas"); pcv.width = 256; pcv.height = 352; const pg = pcv.getContext("2d");
  pg.fillStyle = "#ffffff"; pg.fillRect(0, 0, 256, 352); pg.fillStyle = "rgba(40,30,20,0.38)";
  for (let col = 0; col < 2; col++) for (let y = 24; y < 330; y += 15) pg.fillRect(18 + col * 122, y, 96 - ((y * 7) % 30), 6);
  const ptex = new THREE.CanvasTexture(pcv); ptex.colorSpace = THREE.SRGBColorSpace; ptex.anisotropy = 8;
  const sheets = [...Array(NS)].map(() => mkSheet(new THREE.MeshStandardMaterial({ color: new THREE.Color(paper), map: ptex, roughness: 0.95, transparent: true }), 0.022));
  const tara = mkTara(W, { lantern: false });
  const lw = pill(W, "magnet", { font: "serif", size: 56, color: P.ink }), rw = pill(W, "monkey →", { font: "serif", size: 52, color: P.coralInk });
  const look = card2(W), frac = card2(W), click = card2(W);
  const tLook = c("look", 2), tPage1 = c("page1", 5), tOpen = c("open", 7), tMag = c("magnet", 9), tOut = c("out", 12), tAgain = c("again", 15), tHalf = c("half", 18), tClick = c("click", 21), tThrow = c("throw", 26);
  const peeks = [tOpen, c("mid2", 14), tAgain + 0.5, tAgain + 1.5];
  const cam = camRig([
    { t: 0, pos: [-7.0, 2.6, 8.4], look: [-9.8, 1.4, 1.6] },
    { t: tOpen - 0.6, pos: [BX - 0.2, 4.6, BZ + 3.8], look: [BX - 0.2, BY, BZ], d: 2.0 },
    { t: tClick - 0.4, pos: [BX - 0.8, 3.4, BZ + 5.8], look: [BX - 0.6, BY - 0.7, BZ], d: 2.4 },
  ]);
  // which sheets are thrown away at peek k: the front half of what is left each time
  const range = [[0, NS - 1], [12, NS - 1], [18, NS - 1], [21, NS - 1], [22, NS - 1]];

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, 0.42);
    st.set(t, { lantern: lan });
    // open: the front cover swings left; at each peek, the dead front half of what's left turns, greys and lifts away
    const opened = ramp(t, tOpen - 0.4, 0.9, E.inOut);
    covers[0].piv.rotation.z = Math.PI * 0.97 * opened; covers[0].piv.position.y = BY - 0.03;
    covers[1].piv.rotation.z = 0; covers[1].piv.position.y = BY - 0.03 - 0.0;
    let k = 0; peeks.forEach((p, i) => { if (t >= p) k = i + 1; });
    sheets.forEach((sh, i) => {
      // the peek at which this sheet is turned to the left (and discarded)
      let pk = -1; for (let q = 0; q < 4; q++) if (i < range[q + 1][0] && i >= range[q][0]) pk = q;
      const turn = pk >= 0 ? ramp(t, peeks[pk] - 0.3 + (pk === 0 ? 0 : 0.02 * (i - range[pk][0])), 0.6, E.inOut) : 0;
      const gone = pk >= 0 ? ramp(t, (pk === 0 ? tOut : peeks[pk] + 0.5), 0.6) : 0;
      // pages turned to the left pile up there, greyed: "out"; the right pile shrinks peek by peek
      const yoff = (NS - i) * 0.012 * (1 - turn) + i * 0.012 * turn;
      sh.piv.rotation.z = Math.PI * 0.985 * turn; sh.piv.position.y = BY + yoff;
      sh.m.color.set(paper).lerp(new THREE.Color(theme === "dark" ? "#3A3633" : "#7E7770"), gone);
      sh.m.opacity = 1; sh.piv.visible = true;
    });

    pin(W, lw, [BX - PW / 2, BY + 0.3, BZ - 0.3], win(t, tMag, tAgain, 0.3), { refDist: 5 });
    pin(W, rw, [BX + PW / 2, BY + 0.3, BZ - 0.3], win(t, tOut - 0.6, tAgain, 0.3), { refDist: 5 });
    tara.set({ x: BX - 2.2, z: BZ - 0.3, scale: 1.4, fade: 1, glow: 0.3, refDist: 8, nameOp: win(t, 0.3, 4, 0.3), hop: 0.08 * Math.abs(Math.sin(t * 5)) * win(t, tOpen, tOpen + 1.2, 0.2) });
    // the task (top), the halving (right), then the click sentence
    look.set(`<div style="font-size:54px;font-weight:650">Find ${mono("monkey", P.coralInk, 56, 650)}</div>`, 960, 165, win(t, tLook, tClick - 0.3, 0.3), { edge: P.coral });
    const fr = ["1", "½", "¼", "⅛", "1/16"];
    frac.set(`${cap("pages still in play", P.ink3, 28)}<div style="white-space:nowrap">${fr.slice(0, 4).map((f, i) => `<span style="opacity:${i <= k ? 1 : 0.2}">${mono(f, i === k ? P.coralInk : P.ink, 72)}</span>`).join(`<span style="color:${P.ink3};font-size:44px"> → </span>`)}</div>`,
      1690, 330, win(t, tOut, tClick - 0.3, 0.3));
    click.set(`<div style="font-size:60px;font-weight:700">Look at the middle.</div><div style="font-size:52px;font-weight:650;color:${P.coralInk};opacity:${ramp(t, tThrow, 0.4).toFixed(2)}">Throw away the half that can't hold it.</div>`,
      960, 880, win(t, tClick, 1e9, 0.4), { edge: P.coral, pad: "20px 44px" });
  }
  return { W, frame: frame_ };
}
