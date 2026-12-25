// films/_kit3d/camera_check.mjs: the STATIC motion check ("no warping lines"), run by build.mjs after every build.
// It renders nothing. It loads the built film's scene modules (video/assets/scenes) in Node with a stub WebGL renderer
// and a stub DOM, steps every scene's frame(t) at 30 fps exactly as the renderer would, and measures how far the picture
// moves per frame: the median screen motion (1080p px) of what the camera sees (the floor within 40 units, else things
// at the subject's depth); a one-frame jump between two held shots is a cut and is allowed. That model does not see walls or
// shelves beside the camera, nor the far background in a swing (~1.1 px/frame per °/s of turn), which move much faster (the
// hash-maps library flights: 9-18 px/frame here, 22-56 in the render; the tries forest in a 36°/s swing): pass such things
// only by cutting, and trust motion_check.py on the draft over this number. It also greps the scene code
// for streak / speed-line / warp effects, lists the moves camRig had to slow or cut (CAMERA NOTES), and warns when two
// of the kit's characters stand in one spot (they z-fight) or inside each other for half a second or more.
//   node films/_kit3d/camera_check.mjs <film_dir> [--all] [--dump out.csv]   (--all also lists every scene's peak and cuts)
// Why 24 px per frame: no motion blur is rendered, so each frame of a move is a sharp copy of the last one shifted by N
// px. Lockers, tiles, rails and grid lines repeat every ~50-150 px on screen; once they shift by more than about half
// that per frame the eye can't match them and they crawl the wrong way ("warping lines"). With the kit's 32° lens
// (f ≈ 1,880 px) 24 px/frame is a pan of 22°/s, a sideways glide of 0.38 x the subject distance per second, or a push-in
// of about the subject distance per second. motion_check.py measures the same on the rendered MP4 (and flags > 32 px).
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { registerHooks } from "module";

export const LIMITS = { px: 24, fps: 30, minRun: 3 };
const KIT = path.dirname(fileURLToPath(import.meta.url));
const VENDOR = path.join(KIT, "assets", "vendor", "three");

// ---------------------------------------------------------------- stub "three": the real module, minus the GPU
let hooked = false;
function hook() {
  if (hooked) return;
  hooked = true;
  const real = pathToFileURL(path.join(VENDOR, "three.module.min.js")).href;
  const shim = "data:text/javascript," + encodeURIComponent(`export * from ${JSON.stringify(real)};
export class WebGLRenderer {
  constructor(p = {}) { this.domElement = p.canvas; this.shadowMap = { enabled: false, type: 0 }; this.outputColorSpace = "srgb";
    this.toneMapping = 0; this.toneMappingExposure = 1; this.info = { render: {}, memory: {} };
    this.capabilities = { getMaxAnisotropy: () => 8, isWebGL2: true, maxTextures: 16, maxSamples: 4 }; }
  setPixelRatio() {} getPixelRatio() { return 1; } setSize() {} getSize(v) { return v.set(1920, 1080); } getDrawingBufferSize(v) { return v.set(1920, 1080); }
  render() {} clear() {} setClearColor() {} setClearAlpha() {} getClearColor(c) { return c; } setRenderTarget() {} getRenderTarget() { return null; }
  compile() {} dispose() {} getContext() { return {}; } setAnimationLoop() {} readRenderTargetPixels() {} initTexture() {} setViewport() {} setScissor() {} setScissorTest() {}
}
export class PMREMGenerator { constructor() {} fromScene() { return { texture: null, dispose() {} }; } fromEquirectangular() { return { texture: null, dispose() {} }; }
  fromCubemap() { return { texture: null, dispose() {} }; } compileEquirectangularShader() {} compileCubemapShader() {} dispose() {} }`);
  registerHooks({
    resolve(spec, ctx, next) {
      if (spec === "three") return { url: shim, shortCircuit: true };
      if (spec.startsWith("three/addons/")) return { url: pathToFileURL(path.join(VENDOR, "addons", spec.slice(13))).href, shortCircuit: true };
      return next(spec, ctx);
    },
  });
}

// ---------------------------------------------------------------- stub DOM (tags, overlays, canvas textures)
const noop = () => {};
function ctx2d(canvas) {
  const o = { canvas, measureText: (s) => ({ width: String(s).length * 10, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2 }),
    createLinearGradient: () => ({ addColorStop: noop }), createRadialGradient: () => ({ addColorStop: noop }), createConicGradient: () => ({ addColorStop: noop }),
    createPattern: () => ({}), getImageData: (x, y, w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(Math.max(1, w * h * 4)) }),
    createImageData: (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(Math.max(1, w * h * 4)) }), getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }),
    isPointInPath: () => false };
  return new Proxy(o, { get: (t, k) => (k in t ? t[k] : typeof k === "string" ? noop : undefined), set: (t, k, v) => ((t[k] = v), true) });
}
function el(tag = "div") {
  const style = new Proxy({ cssText: "" }, { get: (t, k) => (k in t ? t[k] : typeof k === "string" ? (k === "setProperty" || k === "removeProperty" ? noop : "") : undefined), set: (t, k, v) => ((t[k] = v), true) });
  const node = { tagName: String(tag).toUpperCase(), nodeName: String(tag).toUpperCase(), style, children: [], childNodes: [], dataset: {}, innerHTML: "", textContent: "", width: 300, height: 150,
    appendChild(c) { this.children.push(c); return c; }, insertBefore(c) { return c; }, removeChild(c) { return c; }, replaceChildren: noop, append: noop, prepend: noop, remove: noop,
    setAttribute: noop, getAttribute: () => null, removeAttribute: noop, hasAttribute: () => false, addEventListener: noop, removeEventListener: noop,
    classList: { add: noop, remove: noop, toggle: noop, contains: () => false }, querySelector: () => el("div"), querySelectorAll: () => Array.from({ length: 12 }, () => el("div")),
    getBoundingClientRect: () => ({ x: 0, y: 0, width: 0, height: 0, top: 0, left: 0, right: 0, bottom: 0 }), cloneNode() { return el(tag); },
    getContext() { return ctx2d(this); }, toDataURL: () => "data:," };
  return new Proxy(node, { get: (t, k) => (k in t ? t[k] : typeof k === "string" ? noop : undefined), set: (t, k, v) => ((t[k] = v), true) });
}
function installDom() {
  if (globalThis.document?.__stub) return;
  const doc = { __stub: true, createElement: el, createElementNS: (ns, tag) => el(tag), createTextNode: (s) => ({ textContent: s }), getElementById: () => el("div"),
    querySelector: () => el("div"), querySelectorAll: () => [], body: el("body"), head: el("head"), documentElement: el("html"), fonts: { ready: Promise.resolve(), check: () => true, load: () => Promise.resolve([]) },
    addEventListener: noop, removeEventListener: noop };
  globalThis.document = doc;
  if (!globalThis.window) globalThis.window = globalThis;
  for (const [k, v] of Object.entries({ requestAnimationFrame: () => 0, cancelAnimationFrame: noop, getComputedStyle: () => el("div").style, devicePixelRatio: 1, innerWidth: 1920, innerHeight: 1080 }))
    if (!(k in globalThis)) globalThis[k] = v;
  if (!globalThis.Image) globalThis.Image = class { constructor() { return el("img"); } };
  if (!globalThis.ImageData) globalThis.ImageData = class { constructor(w, h) { this.width = w; this.height = h; this.data = new Uint8ClampedArray(w * h * 4); } };
}

// ---------------------------------------------------------------- the effect grep
// speed lines, streaks and warp effects are banned outright ("No warping lines", SKILL.md). Comments don't count.
const BANNED = /\b(streaks?|speed[-_ ]?lines?|speedlines?|warp(?:[-_ ]?speed)?|hyperspace|zoom[-_ ]?lines?|motion[-_ ]?blur)\b/i;
export function grepEffects(dir) {
  const out = [];
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".js") && f !== "lib.js" && f !== "cine.js").sort()) {
    fs.readFileSync(path.join(dir, f), "utf8").split("\n").forEach((line, i) => {
      const code = line.replace(/\/\/.*$/, "").replace(/(["'`])(?:\\.|(?!\1).)*\1/g, '""'); // no comments, no strings
      const m = code.match(BANNED);
      if (m) out.push(`${f}:${i + 1}: "${m[0]}" (no streaks, speed lines or warp effects)`);
    });
  }
  return out;
}

// ---------------------------------------------------------------- the camera probe
const fmtT = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;
/** Step one scene at fps; returns per-frame { t, speed (u/s), turn (deg/s), cut } and the camera's look distance. */
async function probe(dir, s, fps) {
  const lib = await import(pathToFileURL(path.join(dir, "lib.js")).href).catch(() => ({}));
  if (lib.CAM) { lib.CAM.log.length = 0; lib.CAM.rigs = 0; }
  const mod = await import(pathToFileURL(path.join(dir, `${s.sid}.js`)).href);
  const canvas = el("canvas"), overlay = el("div");
  const api = mod.default({ canvas, overlay, theme: "light", info: s });
  const governed = lib.CAM ? lib.CAM.log.splice(0) : [];
  const W = api.W, cam = W.camera, look0 = W.look;
  let lookAt = null;
  W.look = (pos, look, ...r) => { lookAt = look.clone ? look.clone() : look; return look0(pos, look, ...r); };
  const n = Math.max(1, Math.floor(s.dur * fps)), rows = [];
  let pp = null, pd = null, prevCam = null, pts = null;
  const THREE = await import("three");
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), v = new THREE.Vector3();
  const floorY = W.floorY ?? 0, plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -floorY);
  // world points under a 16 x 9 grid of the screen: where each ray meets the floor (within 40 units), else the subject depth
  const sample = (c, dist) => {
    const out = [];
    for (let j = 0; j < 9; j++) for (let i = 0; i < 16; i++) {
      ndc.set(-1 + (2 * i + 1) / 16, -1 + (2 * j + 1) / 9); ray.setFromCamera(ndc, c);
      const hit = ray.ray.intersectPlane(plane, v.set(0, 0, 0)) && v.distanceTo(c.position) < 40 ? v.clone() : ray.ray.at(dist, new THREE.Vector3());
      out.push(hit);
    }
    return out;
  };
  // the kit's characters (a group holding a capsule body and a sphere head): two standing in one spot z-fight, their
  // bodies swapping colour every frame (fast-and-slow-pointers 1:55.8, the hare on the tortoise after the catch)
  const isWalker = (g) => g.children && g.children.some((m) => m.geometry?.type === "CapsuleGeometry") && g.children.some((m) => m.geometry?.type === "SphereGeometry");
  const walkers = []; W.scene.traverse((o) => { if (o.isGroup && isWalker(o)) walkers.push(o); });
  const wa = new THREE.Vector3(), wb = new THREE.Vector3();
  for (let k = 0; k <= n; k++) {
    const t = Math.min(k / fps, s.dur - 1e-3);
    // frame(t) must never throw: in the renderer a throw skips W.render, so the canvas freezes on the last good frame
    try { api.frame(t); } catch (e) { (rows.errors ??= []).push({ t, msg: String(e && e.message || e).split("\n")[0].slice(0, 100) }); continue; }
    const on = walkers.filter((g) => g.visible && (!g.parent || g.parent.visible !== false));
    for (let i = 0; i < on.length; i++) for (let j = i + 1; j < on.length; j++) {
      on[i].updateWorldMatrix(true, false); on[j].updateWorldMatrix(true, false);
      on[i].getWorldPosition(wa); on[j].getWorldPosition(wb);
      const sc = Math.max(Math.abs(on[i].scale.y), Math.abs(on[j].scale.y), 0.2), d = Math.hypot(wa.x - wb.x, wa.z - wb.z);
      if (d < 0.25 * sc && Math.abs(wa.y - wb.y) < 0.4 * sc) (rows.overlap ??= []).push({ t, d });
    }
    cam.updateMatrixWorld(true);
    const p = cam.position.clone(), d = cam.getWorldDirection(p.clone());
    const dist = lookAt ? Math.max(0.5, p.distanceTo(lookAt)) : 8;
    if (pp) {
      const step = p.distanceTo(pp), ang = (Math.acos(Math.max(-1, Math.min(1, d.dot(pd)))) * 180) / Math.PI;
      // screen motion: project last frame's sample points with both cameras
      const a = pts.map((q) => q.clone().project(prevCam)), b = pts.map((q) => q.clone().project(cam));
      const m = a.map((q, i) => (q.z > 1 ? 0 : b[i].z > 1 ? 4000 : Math.hypot((b[i].x - q.x) * 960, (b[i].y - q.y) * 540))).sort((x, y) => x - y);
      rows.push({ t, step, ang, speed: step * fps, turn: ang * fps, dist, med: m[Math.floor(m.length / 2)], p90: m[Math.floor(m.length * 0.9)] });
    }
    prevCam = cam.clone(); prevCam.updateMatrixWorld(true); prevCam.updateProjectionMatrix();
    pts = sample(prevCam, dist);
    pp = p; pd = d;
  }
  // a cut: one frame jumps (> 0.25 units or > 6°) while the frames either side hold still (< 15% of the jump)
  rows.forEach((r, i) => {
    const big = r.step > 0.25 || r.ang > 6, a = rows[i - 1], b = rows[i + 1];
    const calm = (q) => !q || (q.step < 0.15 * Math.max(r.step, 0.02) && q.ang < 0.15 * Math.max(r.ang, 0.3));
    r.cut = big && calm(a) && calm(b);
  });
  rows.governed = governed;
  return rows;
}

/** Group frames over the limits into moves; returns warning lines (and, with all, a line per move and cut). */
function judge(s, rows, L, all) {
  const out = [], notes = [];
  if (rows.errors) { // group the frames that threw
    let a = rows.errors[0], b = a;
    const put = () => out.push(`${s.sid} ${fmtT(s.start + a.t)}-${fmtT(s.start + b.t)} (scene ${a.t.toFixed(2)}-${b.t.toFixed(2)} s): frame(t) throws "${a.msg}": those frames freeze`);
    for (const e of rows.errors.slice(1)) { if (e.t - b.t > 1.5 / L.fps) { put(); a = e; } b = e; }
    put();
  }
  if (rows.overlap) { // group the frames where two characters share a spot; a brief pass through each other is fine
    let a = rows.overlap[0], b = a, dm = a.d;
    const put = () => {
      const len = b.t - a.t + 1 / L.fps, where = `${s.sid} ${fmtT(s.start + a.t)}-${fmtT(s.start + b.t)} (scene ${a.t.toFixed(1)}-${b.t.toFixed(1)} s): two characters`;
      if (dm < 0.01 && len >= 0.1) out.push(`${where} stand in one spot (${dm.toFixed(2)} units apart): they z-fight, their bodies swapping colour frame to frame; give each its own lane or spot`);
      else if (len >= 0.5) out.push(`${where} stand inside each other for ${len.toFixed(1)} s (${dm.toFixed(2)} units apart); give each its own lane or spot`);
    };
    for (const e of rows.overlap.slice(1)) { if (e.t - b.t > 1.5 / L.fps) { put(); a = e; dm = e.d; } b = e; dm = Math.min(dm, e.d); }
    put();
  }
  for (const g of rows.governed || [])
    notes.push(`${s.sid} ${fmtT(s.start + g.t)} (scene ${g.t.toFixed(1)} s): a camRig move ran ${g.peak} px/frame, so camRig ${g.kind === "cut" ? "made it a cut" : `slowed it (d ${g.d0} → ${g.d} s)`}: restage it`);
  let run = null;
  const flush = () => {
    if (run && run.n >= L.minRun) out.push(`${s.sid} ${fmtT(s.start + run.t0)}-${fmtT(s.start + run.t1)} (scene ${run.t0.toFixed(1)}-${run.t1.toFixed(1)} s): ` +
      `the picture moves ${Math.round(run.px)} px/frame (camera ${run.speed >= 100 ? Math.round(run.speed).toLocaleString("en-US") : run.speed.toFixed(1)} units/s, ${Math.round(run.turn)}°/s; ` +
      `limit ${L.px} px/frame): cut on the cue, or slow it down`);
    run = null;
  };
  for (const r of rows) {
    if (r.cut) { flush(); if (all) notes.push(`${s.sid} ${fmtT(s.start + r.t)} cut (${r.step.toFixed(2)} units, ${r.ang.toFixed(0)}°)`); continue; }
    if (r.med > L.px) {
      if (!run) run = { t0: r.t - 1 / L.fps, t1: r.t, n: 0, px: 0, speed: 0, turn: 0 };
      run.t1 = r.t; run.n++; run.px = Math.max(run.px, r.med); run.speed = Math.max(run.speed, r.speed); run.turn = Math.max(run.turn, r.turn);
    } else flush();
  }
  flush();
  if (all) {
    const live = rows.filter((r) => !r.cut), mx = (k) => Math.max(0, ...live.map((r) => r[k] ?? 0));
    notes.unshift(`${s.sid} peak ${mx("med").toFixed(1)} px/frame, ${mx("speed").toFixed(2)} units/s, ${mx("turn").toFixed(1)}°/s`);
  }
  return { warnings: out, notes };
}

/**
 * Check a built film. scenes: build.mjs's scene list (sid, start, dur, cues, ...). Returns { warnings, notes, skipped }.
 * Never throws: a scene that won't load in Node is reported as skipped (the MP4 check still covers it).
 */
export async function checkCameras(root, scenes, o = {}) {
  const L = { ...LIMITS, ...(o.limits || {}) }, dir = path.join(root, "video", "assets", "scenes");
  hook(); installDom();
  const warnings = [], notes = [], skipped = [], governed = [];
  for (const g of grepEffects(dir)) warnings.push(g);
  for (const s of scenes) {
    try {
      const rows = await probe(dir, s, L.fps);
      if (o.dump) for (const r of rows) o.dump.push([s.sid, +(s.start + r.t).toFixed(3), +r.t.toFixed(3), +r.speed.toFixed(3), +r.turn.toFixed(2), +r.dist.toFixed(2), +(r.med ?? 0).toFixed(2), +(r.p90 ?? 0).toFixed(2), r.cut ? 1 : 0].join(","));
      for (const g of rows.governed) governed.push({ sid: s.sid, ...g });
      const j = judge(s, rows, L, o.all);
      warnings.push(...j.warnings); notes.push(...j.notes);
    } catch (e) {
      skipped.push(`${s.sid}: ${String(e && e.message || e).split("\n")[0].slice(0, 140)}`);
    }
  }
  return { warnings, notes, skipped, governed };
}

// ---------------------------------------------------------------- CLI
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = process.argv[2] && path.resolve(process.argv[2]);
  if (!root) { console.error("usage: node films/_kit3d/camera_check.mjs <film_dir> [--all]"); process.exit(2); }
  const html = fs.readFileSync(path.join(root, "video", "index.html"), "utf8");
  const scenes = JSON.parse(html.match(/const SCENES = (\[.*?\]);\n/s)[1]);
  const di = process.argv.indexOf("--dump"), dump = di > 0 ? [] : null;
  const r = await checkCameras(root, scenes, { all: process.argv.includes("--all"), dump });
  if (dump) fs.writeFileSync(process.argv[di + 1], "sid,T,t,speed,turn,dist,med,p90,cut\n" + dump.join("\n") + "\n");
  const gi = process.argv.indexOf("--governed");
  if (gi > 0) fs.writeFileSync(process.argv[gi + 1], JSON.stringify(r.governed, null, 1) + "\n");
  if (r.notes.length) console.log(r.notes.join("\n"));
  if (r.skipped.length) console.log("\nCAMERA CHECK SKIPPED (the MP4 check still covers these):\n" + r.skipped.join("\n"));
  console.log(r.warnings.length ? "\nCAMERA WARNINGS:\n" + r.warnings.join("\n") : "\ncamera: no warnings");
  process.exit(r.warnings.length ? 1 : 0);
}
