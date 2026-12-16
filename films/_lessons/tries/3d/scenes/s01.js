// s01 "Type car, get cardigan" (cold open): morning at the forest edge by the village. Tara types C, A, R and her phone
// offers car, card, cardigan (the lesson hook). The dictionary as a long row of word tiles (code DICT, fading into the
// distance) with a scan frame crawling along it and jumping back to the start; then car, card and cardigan hop into
// three far-apart hash buckets (toy hash: 4, 7, 2). The question stays open under the title.
import { E, ramp, win, lerp, clamp, camRig, studio, tile, frame as frameRail, tara as mkTara } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { forest, moodOf, card2, mono, eyebrow40, phoneHtml, phoneProp, buckets, panel } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 26, fogFar: 120 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow40(W, info.index, info.title);
  const fo = forest(W, { seed: 3, clear: [-30, 30, -7, 14] });
  const bd = backdrop(W, { cx: 4, z: -16, seed: 21 });
  const H = D.hook, DICT = D.sig.words;
  const tara = mkTara(W, { lantern: false }), ph = phoneProp(W);
  const RX = (i) => -3.2 + i * 2.2, RZ = 0.6;
  const row = DICT.map((w) => tile(W, w, { w: 1.95, h: 0.78, d: 0.32, font: "mono", size: 50, weight: 700 }));
  const scanF = frameRail(W, { color: P.coral });
  const bk = buckets(W, H.nb), BX = (i) => -4.4 + i * 1.75, BZ = -3.6;
  const phone = card2(W), top = card2(W), title = card2(W);
  const tC = c("c", 4), tA = c("a", 4.6), tR = c("r", 5.2), tOff = c("offers", 8), tCard = c("card", 9.2), tCdg = c("cardigan", 10.4);
  const tTara = c("tara", 14), tDict = c("dict", 20), tScan = c("scan", 24), tOver = c("over", 27.5), tHash = c("hash", 31), tFiles = c("files", 33);
  const tQ = c("question", 38), tWithout = c("without", 41);
  const hop = H.words.map((w, i) => c("h_" + w, tFiles + 0.5 + i * 0.7));
  const TX = -1.6, TZ = 3.6;
  const cam = camRig([
    { t: 0, pos: [-0.2, 1.9, 8.6], look: [-1.0, 1.1, 2.2] },
    { t: 0.2, pos: [0.3, 1.95, 8.0], look: [-0.9, 1.1, 2.2], d: 8 },
    // a cut to the dictionary row: the swing across (80° while trucking 9 units) streamed the forest past at 26-39 px a frame
    { cut: true, t: tDict - 0.6, pos: [-8.6, 3.4, 5.4], look: [6, 0.4, -0.6] },
    { t: tHash - 0.6, pos: [1.7, 7.2, 10.2], look: [1.7, 0.3, -2.2], d: 2.4 },
    { t: tQ - 0.2, pos: [1.4, 8.4, 14.0], look: [1.2, 0.8, -2.0], d: 3.0 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 0.02);
    fo.set(t); bd.set(t, { cloudFade: 0.85 });
    // Tara texting
    tara.set({ x: TX, z: TZ, scale: 1.5, fade: 1, glow: 0.3, refDist: 7, nameOp: win(t, 0.4, tDict - 0.6, 0.3), hop: 0.08 * Math.abs(Math.sin(t * 7)) * win(t, tTara, tTara + 3, 0.2) });
    ph.set({ x: TX + 0.3, y: 0.72, z: TZ + 0.3, scale: 1.5 });
    const typed = "car".slice(0, t >= tR ? 3 : t >= tA ? 2 : t >= tC ? 1 : 0);
    const chips = [["car", tOff], ["card", tCard], ["cardigan", tCdg]].map(([w, tt]) => ({ w, k: ramp(t, tt, 0.4, E.outBack), hi: w === "cardigan" && t >= tCdg })).filter((q) => q.k > 0.01);
    phone.set(phoneHtml(P, typed, chips, Math.floor(t * 2) % 2 === 0), 1380, 500, win(t, 0.3, tDict - 0.6, 0.4), { pad: "0", edge: "transparent", style: "background:transparent;box-shadow:none;border:none" });
    // the dictionary row: tiles stand up, the scan frame crawls along, then starts over
    const scanPos = t < tOver ? (t - tScan) / 0.32 : (t - tOver - 0.3) / 0.32;
    const si = Math.floor(clamp(scanPos, 0, DICT.length - 1));
    row.forEach((tl, i) => {
      const flying = H.words.indexOf(DICT[i]), hk = flying >= 0 ? ramp(t, hop[flying], 0.9, E.inOut) : 0;
      let x = RX(i), z = RZ, y = 0;
      if (flying >= 0 && hk > 0) { const bx = BX(H.buckets[DICT[i]]); x = lerp(x, bx, hk); z = lerp(RZ, BZ, hk); y = Math.sin(Math.PI * hk) * 2.2 + 0.3 * hk; }
      const seen = t >= tScan && t < tHash - 0.5 && i === si && scanPos >= 0;
      tl.set({ x, z, y, labelOp: flying >= 0 ? 1 : clamp((11.5 - i) / 3), fade: ramp(t, tDict - 0.4 + Math.min(i, 12) * 0.05, 0.5, E.outBack), tint: flying >= 0 && hk > 0 ? P.coral : seen ? P.coral : (theme === "dark" ? "#E8DCC2" : P.raised), tintK: 1, color: (flying >= 0 && hk > 0) || seen ? "#FFFFFF" : "#1C1917", refDist: 10, rx: 0 });
    });
    const sx = RX(si);
    scanF.set({ x0: sx - 1.1, x1: sx + 1.1, z: RZ, h: 1.15, d: 0.8, fade: win(t, tScan, tHash - 0.6, 0.3) * (scanPos >= 0 ? 1 : 0) });
    bk.set({ x0: BX(0), dx: 1.75, z: BZ, fade: ramp(t, tHash - 0.2, 0.6, E.outBack), hi: (i) => H.words.some((w, k) => H.buckets[w] === i && t >= hop[k] + 0.8) ? 1 : 0, refDist: 11 });
    // top: the scan, then the hash map, then the question
    let html = null, edge = P.rule, op = 0;
    if (t >= tScan && t < tHash - 0.3) { html = `<div style="font-size:52px;font-weight:650">check every word… <span style="color:${P.coral}">start over</span> each letter</div>`; op = win(t, tScan, tHash - 0.3, 0.3); edge = P.coral; }
    else if (t >= tHash && t < tQ - 0.3) { html = `<div style="font-size:52px;font-weight:650">hash map: ${mono("car", P.coralInk, 54)} ${mono("card", P.coralInk, 54)} ${mono("cardigan", P.coralInk, 54)} far apart</div>`; op = win(t, tHash, tQ - 0.3, 0.3); edge = P.coral; }
    else if (t >= tQ) { html = `<div style="font-size:56px;font-weight:700">Every ${mono("car", P.coralInk, 60)} word… without scanning?</div>`; op = ramp(t, tQ, 0.4); edge = P.coral; }
    top.set(html ?? "", 960, 165, html ? op : 0, { edge });
    title.set(`<div style="font-family:Fraunces,Georgia,serif;font-size:120px;font-weight:600;letter-spacing:-0.02em;color:${P.ink};line-height:1.05">Tries</div>`,
      960, 880, win(t, tWithout, 1e9, 0.6), { pad: "18px 70px 24px", edge: P.coral, style: `background:${panel(W)}`, scale: lerp(0.95, 1, ramp(t, tWithout, 1.4, E.out)) });
  }
  return { W, frame: frame_ };
}
