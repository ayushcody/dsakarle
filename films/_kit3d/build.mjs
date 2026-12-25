// films/_kit3d/build.mjs (kit v2): node films/_kit3d/build.mjs <film_dir>
// Copies the kit (lib.js, cine.js, vendor, fonts) into <film_dir>/video, then the film's own scenes/ (which may
// override a kit module). Original notes follow.
// build.mjs: assembles the 3D film from storyboard.json + audio/manifest.json + build/words/ + scenes/<sid>.js.
//   node build.mjs [root]        (root defaults to this folder)
// One page, one WebGL canvas, one paused GSAP timeline: scene modules build their own THREE.Scene on the shared
// renderer, and main draws whichever scene is on at time t, dipping through --paper between scenes.
// Cues: scenes/<sid>.cues.json { "name": ["s01a", "spoken phrase" | ["alt", ...], occurrence?, offsetSeconds?], "_extra": 1.2 }
// Theme: the "theme" composition variable (render with --variables '{"theme":"dark"}'), or ?theme=dark.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const KIT = path.dirname(fileURLToPath(import.meta.url));
if (!process.argv[2]) { console.error("usage: node films/_kit3d/build.mjs <film_dir>"); process.exit(1); }
const ROOT = path.resolve(process.argv[2]);
const VIDEO = path.join(ROOT, "video"), SCN = path.join(ROOT, "scenes");
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
const sb = read("storyboard.json"), man = read("audio/manifest.json");
// ONLY=s03,s04 builds just those scenes (for checking a scene on its own)
const ONLY = process.env.ONLY ? process.env.ONLY.split(",") : null;
if (ONLY) sb.scenes = sb.scenes.filter((s) => ONLY.includes(s.id));
const PAD = 0.6, HEAD = 1.0, warnings = [];

// numbers: the transcriber spells them out, scripts write digits
const UNITS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const NUM = Object.fromEntries([...UNITS.map((w, i) => [w, i]), ...Object.entries(TENS)]);
const tok = (w) => { const s = String(w).toLowerCase().replace(/[^a-z0-9]+/g, ""); return s in NUM ? String(NUM[s]) : s; };
const norm = (s) => String(s).replace(/-/g, " ").split(/\s+/).map(tok).filter(Boolean);
const words = {};
for (const s of sb.scenes) for (const b of s.beats) {
  const f = path.join(ROOT, "build", "words", `${b.id}.json`);
  words[b.id] = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")).map((w) => ({ ...w, n: tok(w.text) })).filter((w) => w.n) : [];
}

/** Start time (s, from the beat start) of the occ-th occurrence of phrase in the beat's word timings. */
function find(bid, phrase, occ) {
  const ws = words[bid], want = norm(phrase).join("");
  let seen = 0;
  for (let i = 0; i < ws.length; i++) {
    let acc = "";
    for (let k = i; k < ws.length && acc.length < want.length; k++) acc += ws[k].n;
    if (acc === want && ++seen === occ) return ws[i].start;
  }
  // one misheard word allowed in phrases of 4+ words
  const wt = norm(phrase);
  if (wt.length >= 4) for (let i = 0; i + wt.length <= ws.length; i++) {
    let miss = 0;
    for (let j = 0; j < wt.length && miss <= 1; j++) if (ws[i + j].n !== wt[j]) miss++;
    if (miss <= 1 && ++seen === occ) return ws[i].start;
  }
  return null;
}
function cueIn(beatStart, bid, phrase, occ = 1, off = 0) {
  if (!(bid in beatStart)) { warnings.push(`cue beat ${bid} is not in this scene`); return 0; }
  const list = Array.isArray(phrase) ? phrase : [phrase];
  for (const p of list) { const t = find(bid, p, occ); if (t !== null) return beatStart[bid] + t + off; }
  const nar = norm(man[bid].text), want = norm(list[0]);
  let idx = -1, seen = 0;
  for (let i = 0; i <= nar.length - want.length; i++) if (want.every((w, q) => nar[i + q] === w) && ++seen === occ) { idx = i; break; }
  warnings.push(`${bid}: cue "${list[0]}"#${occ} ${idx < 0 ? "NOT IN TEXT" : "not in transcript, estimated"}`);
  return beatStart[bid] + (idx < 0 ? 0.5 : idx / nar.length) * man[bid].duration_s + off;
}

fs.mkdirSync(path.join(VIDEO, "assets/audio"), { recursive: true });
fs.mkdirSync(path.join(VIDEO, "assets/scenes"), { recursive: true });
for (const f of ["lib.js", "cine.js"]) fs.copyFileSync(path.join(KIT, f), path.join(VIDEO, "assets/scenes", f));
for (const d of ["vendor", "fonts"]) fs.cpSync(path.join(KIT, "assets", d), path.join(VIDEO, "assets", d), { recursive: true });
for (const f of fs.readdirSync(SCN)) if (f.endsWith(".js")) fs.copyFileSync(path.join(SCN, f), path.join(VIDEO, "assets/scenes", f));

let clock = 0;
const scenes = [], audios = [], chapters = [];
sb.scenes.forEach((scene, si) => {
  const sid = scene.id, beatStart = {}, beats = {};
  let t = HEAD;
  for (const b of scene.beats) {
    if (!man[b.id]) throw new Error(`no audio for ${b.id}`);
    t += b.gap_before ?? 0; // a held silence before this beat (e.g. after "pause and work it out")
    beatStart[b.id] = t; beats[b.id] = { start: +t.toFixed(3), end: +(t + man[b.id].duration_s).toFixed(3) };
    audios.push({ id: b.id, start: clock + t, dur: man[b.id].duration_s });
    fs.copyFileSync(path.join(ROOT, man[b.id].file), path.join(VIDEO, "assets/audio", `${b.id}.wav`));
    t += man[b.id].duration_s + PAD;
  }
  if (!fs.existsSync(path.join(SCN, `${sid}.js`))) throw new Error(`missing scenes/${sid}.js`);
  const cf = path.join(SCN, `${sid}.cues.json`);
  const spec = fs.existsSync(cf) ? JSON.parse(fs.readFileSync(cf, "utf8")) : {};
  const cues = {};
  for (const [name, v] of Object.entries(spec)) if (!name.startsWith("_")) cues[name] = typeof v === "number" ? v : +cueIn(beatStart, ...v).toFixed(3);
  const dur = +(t - PAD + (spec._extra ?? 1.4)).toFixed(3);
  scenes.push({ sid, index: si + 1, count: sb.scenes.length, title: scene.title, start: +clock.toFixed(3), dur, cues, beats });
  chapters.push({ t: +clock.toFixed(2), title: scene.title });
  clock += dur;
});
const total = +clock.toFixed(3);

fs.writeFileSync(path.join(VIDEO, "index.html"), `<!doctype html>
<html lang="en" data-theme="light" data-composition-variables='[{"id":"theme","type":"enum","label":"Theme","default":"${process.env.THEME === "dark" ? "dark" : "light"}","options":[{"value":"light","label":"Light"},{"value":"dark","label":"Dark"}]}]'>
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1920, height=1080" />
<script type="importmap">{"imports":{"three":"./assets/vendor/three/three.module.min.js","three/addons/":"./assets/vendor/three/addons/"}}</script>
<script src="assets/vendor/gsap.min.js"></script>
<style>
@font-face{font-family:Inter;src:url(assets/fonts/Inter-Variable.woff2) format('woff2');font-weight:100 900}
@font-face{font-family:'JetBrains Mono';src:url(assets/fonts/JetBrainsMono-Variable.woff2) format('woff2');font-weight:100 800}
@font-face{font-family:Caveat;src:url(assets/fonts/Caveat-500.woff2) format('woff2');font-weight:500}
@font-face{font-family:Fraunces;src:url(assets/fonts/Fraunces-Variable.woff2) format('woff2');font-weight:100 900}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1920px;height:1080px;overflow:hidden;background:#FAFAF9}
html[data-theme="dark"],html[data-theme="dark"] body{background:#121110}
#cv{position:absolute;inset:0;width:1920px;height:1080px}
.ov{position:absolute;inset:0;overflow:hidden;pointer-events:none}
#dip{position:absolute;inset:0;pointer-events:none;opacity:0}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${total}" data-width="1920" data-height="1080">
<canvas id="cv" width="1920" height="1080"></canvas>
${scenes.map((s) => `<div class="ov" id="ov-${s.sid}" style="visibility:hidden"></div>`).join("\n")}
<div id="dip"></div>
${audios.map((a, i) => `<audio id="vo-${a.id}" class="clip" src="assets/audio/${a.id}.wav" data-start="${a.start.toFixed(3)}" data-duration="${a.dur}" data-track-index="${1 + (i % 2)}" data-volume="0.708"></audio>`).join("\n")}
</div>
<script type="module">
${scenes.map((s) => `import ${s.sid} from "./assets/scenes/${s.sid}.js";`).join("\n")}
const SCENES = ${JSON.stringify(scenes)};
const MODS = { ${scenes.map((s) => `${s.sid}`).join(", ")} };
const vars = (window.__hyperframes && window.__hyperframes.getVariables && window.__hyperframes.getVariables()) || {};
const theme = (vars.theme || new URLSearchParams(location.search).get("theme") || "${process.env.THEME === "dark" ? "dark" : "light"}") === "dark" ? "dark" : "light";
document.documentElement.setAttribute("data-theme", theme);
const canvas = document.getElementById("cv"), dip = document.getElementById("dip");
dip.style.background = theme === "dark" ? "#06090C" : "#3A3129"; // a quick dip through dark, like a film cut
const built = SCENES.map((s) => {
  const overlay = document.getElementById("ov-" + s.sid);
  return { s, overlay, api: MODS[s.sid]({ canvas, overlay, theme, info: s }) };
});
const TOTAL = ${total}, DIP = 0.22;
let shown = null;
function draw(T) {
  T = Math.min(Math.max(T, 0), TOTAL - 1e-3);
  let cur = built[built.length - 1];
  for (const b of built) if (T >= b.s.start && T < b.s.start + b.s.dur) { cur = b; break; }
  const t = T - cur.s.start;
  if (shown !== cur) { built.forEach((b) => (b.overlay.style.visibility = b === cur ? "visible" : "hidden")); shown = cur; }
  cur.api.frame(t);
  cur.api.W.render(T);
  // dip through paper at scene edges (not at the very start and end of the film)
  const a = cur.s.index > 1 ? Math.max(0, 1 - t / DIP) : 0;
  const b = cur.s.index < SCENES.length ? Math.max(0, 1 - (cur.s.dur - t) / DIP) : 0;
  dip.style.opacity = Math.max(a, b).toFixed(3);
}
const clock = { t: 0 };
const tl = gsap.timeline({ paused: true });
tl.fromTo(clock, { t: 0 }, { t: TOTAL, duration: TOTAL, ease: "none", onUpdate: () => draw(clock.t) }, 0);
window.__timelines = window.__timelines || {};
window.__timelines["main"] = tl;
window.__draw = draw;
draw(0);
</script>
</body>
</html>
`);
fs.writeFileSync(path.join(ROOT, "chapters.json"), JSON.stringify(chapters, null, 2) + "\n");
fs.writeFileSync(path.join(VIDEO, "hyperframes.json"), JSON.stringify({ $schema: "https://hyperframes.heygen.com/schema/hyperframes.json", paths: { assets: "assets" } }, null, 2) + "\n");
console.log(`built ${scenes.length} scenes, ${audios.length} clips, ${total}s (${Math.floor(total / 60)}:${String(Math.round(total % 60)).padStart(2, "0")})`);
for (const c of chapters) console.log(`  ${Math.floor(c.t / 60)}:${String(Math.floor(c.t % 60)).padStart(2, "0")}  ${c.title}`);
if (warnings.length) console.log("\nCUE WARNINGS:\n" + warnings.join("\n"));
// No warping lines: the static motion check (camera speed, banned streak/warp effects). motion_check.py checks the MP4.
const { checkCameras } = await import("./camera_check.mjs");
const cam = await checkCameras(ROOT, scenes);
if (cam.notes.length) console.log("\nCAMERA NOTES (camRig slowed or cut a move that was too fast; restage it):\n" + cam.notes.join("\n"));
if (cam.skipped.length) console.log("\nCAMERA CHECK SKIPPED (motion_check.py on the MP4 still covers these):\n" + cam.skipped.join("\n"));
console.log(cam.warnings.length ? "\nCAMERA WARNINGS:\n" + cam.warnings.join("\n") : `camera: no warnings (${scenes.length - cam.skipped.length} scenes stepped at 30 fps; limit 24 px/frame)`);
