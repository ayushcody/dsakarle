#!/usr/bin/env node
// Publish a cinematic lesson film to the site (kit v2).
//   node films/_kit3d/publish.mjs <film_dir> <lesson_slug> [--base /films-media] [--track <main track id>] [--skip-encode]
// 1. films/_kit3d/encode.sh → public/films-media/<slug>/light-{1080,720}.mp4 (+ dark if out/dark.mp4 exists) + posters (unless --skip-encode)
// 2. captions.en.vtt from build/words/<beat>.json + each beat's start in video/index.html
// 3. content/films/<slug>.json (kind "lesson"): sources, posters, captions, chapters (chapters.json), sentence transcript
// --base defaults to /films-media (public/films-media/, git-ignored): the film plays on the local site. Pass the CDN base to go live.
// Short mode: --short <lesson>/<algo> [--track <trackId>] writes content/films/<lesson>__<algo>.json (kind "short", id = the tracer id),
//   media in public/films-media/<lesson>__<algo>/. sync and predicts come from the scenes' cues: a cue named f<N> is the moment
//   trace frame N is on screen, p<N> the predict pause on frame N (its tag is read from the storyboard's "trace" file).
//   Chapters: the scenes that carry "chapter" (true = the scene title, or a string), else every scene.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const VALUED = ["--base", "--track", "--short"];
const [dirArg, lessonSlug] = args.filter((a, i) => !a.startsWith("--") && !VALUED.includes(args[i - 1]));
const SHORT = opt("--short");
const slug = SHORT ? SHORT.replace(/\//g, "__") : lessonSlug; // media folder and manifest file name
if (!dirArg || !lessonSlug) { console.error("usage: publish.mjs <film_dir> <lesson_slug> [--short <lesson>/<algo> --track <id>]"); process.exit(1); }
const KIT = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(KIT, "../..");
const dir = path.resolve(dirArg);
const BASE = opt("--base", "/films-media").replace(/\/$/, "");
const media = path.join(REPO, "public/films-media", slug);

if (!args.includes("--skip-encode")) execFileSync(path.join(KIT, "encode.sh"), [dir, slug], { stdio: "inherit" });
fs.mkdirSync(media, { recursive: true });

const sb = JSON.parse(fs.readFileSync(path.join(dir, "storyboard.json"), "utf8"));
const html = fs.readFileSync(path.join(dir, "video/index.html"), "utf8");
const starts = Object.fromEntries([...html.matchAll(/id="vo-([^"]+)"[^>]*data-start="([\d.]+)"/g)].map((m) => [m[1], +m[2]]));
const total = +html.match(/data-composition-id="main"[^>]*data-duration="([\d.]+)"/)[1];
const SCENES = JSON.parse(html.match(/const SCENES = (\[.*?\]);\n/s)[1]);
let chapters = JSON.parse(fs.readFileSync(path.join(dir, "chapters.json"), "utf8")).map((c) => ({ title: c.title, t: +c.t.toFixed(2) }));
const flagged = sb.scenes.filter((s) => s.chapter);
if (flagged.length) chapters = flagged.map((s) => { const sc = SCENES.find((x) => x.sid === s.id); return { title: s.chapter === true ? s.title : s.chapter, t: +sc.start.toFixed(2) }; });
// sync (f<N>) and predict (p<N>) cues on the film's clock
const sync = [], predicts = [];
const trace = sb.trace ? JSON.parse(fs.readFileSync(path.join(dir, sb.trace), "utf8")) : null;
for (const sc of SCENES) for (const [name, ct] of Object.entries(sc.cues)) {
  const m = name.match(/^([fp])(\d+)$/); if (!m) continue;
  const t = +(sc.start + ct).toFixed(2), frame = +m[2];
  if (m[1] === "f") sync.push({ t, frame });
  else {
    const q = trace?.predicts?.find((p) => p.frame === frame);
    if (!q) throw new Error(`cue ${name} in ${sc.sid}: the trace has no predict on frame ${frame}`);
    predicts.push({ t, frame, tag: q.tag });
  }
}
sync.sort((a, b) => a.t - b.t); predicts.sort((a, b) => a.t - b.t);
if (SHORT && !sync.length) throw new Error("a short needs f<N> cues (trace frame N on screen) for its Stage sync");

// words on the film's clock, beat by beat, using the script's own text for the words (the transcriber writes digits)
const beats = sb.scenes.flatMap((s) => s.beats);
const sentences = [], cues = [];
const manifestPath = path.join(dir, "audio/manifest.json");
const MANIFEST = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, "utf8")) : {};
for (const b of beats) {
  if (!(b.id in starts)) throw new Error(`beat ${b.id} not in video/index.html; rebuild first`);
  const ws = JSON.parse(fs.readFileSync(path.join(dir, "build/words", `${b.id}.json`), "utf8"));
  const len = MANIFEST[b.id]?.duration_s ?? Infinity;   // the last word's end can run past the clip: keep captions inside it
  const t0 = starts[b.id], end = t0 + Math.max((ws.at(-1)?.start ?? 0) + 0.1, Math.min(ws.at(-1)?.end ?? 2, len - 0.1));
  // split the script into sentences and spread them over the beat by word share, snapped to word timings
  const parts = b.narration.match(/[^.!?]+[.!?]+["”’)]*|[^.!?]+$/g).map((s) => s.trim()).filter(Boolean);
  const nW = parts.map((p) => p.split(/\s+/).length), sum = nW.reduce((a, c) => a + c, 0);
  let acc = 0;
  parts.forEach((p, i) => {
    const k0 = Math.min(ws.length - 1, Math.round((acc / sum) * ws.length)), k1 = Math.min(ws.length - 1, Math.round(((acc + nW[i]) / sum) * ws.length) - 1);
    const a = t0 + (ws[k0]?.start ?? 0), z = i === parts.length - 1 ? end : t0 + (ws[Math.max(k0, k1)]?.end ?? 0);
    sentences.push({ t: +a.toFixed(2), end: +z.toFixed(2), text: p });
    acc += nW[i];
  });
}
// captions: one sentence per cue, split at a comma or in half when longer than 84 characters (two lines of 42)
for (const s of sentences) {
  const chunks = [];
  const split = (txt) => {
    if (txt.length <= 84) return chunks.push(txt);
    const mid = txt.length / 2, cut = [...txt.matchAll(/[,;:] |\s/g)].map((m) => m.index).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))[0];
    split(txt.slice(0, cut + 1).trim()); split(txt.slice(cut + 1).trim());
  };
  split(s.text);
  const len = chunks.reduce((a, c) => a + c.length, 0);
  let t = s.t;
  for (const c of chunks) { const d = ((s.end - s.t) * c.length) / len; cues.push({ a: t, z: t + d, text: c }); t += d; }
}
// every caption stays at least 0.8 s: one squeezed by the next starts earlier, taking the time from the one before it
for (let i = cues.length - 2; i > 0; i--) if (cues[i + 1].a - cues[i].a < 0.8) cues[i].a = Math.max(cues[i - 1].a + 0.8, cues[i + 1].a - 0.8);
const ts = (x) => { const h = Math.floor(x / 3600), m = Math.floor((x % 3600) / 60), s = (x % 60).toFixed(3).padStart(6, "0"); return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${s}`; };
const wrap = (txt) => { if (txt.length <= 42) return txt; const mid = txt.length / 2; const i = [...txt.matchAll(/ /g)].map((m) => m.index).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))[0]; return txt.slice(0, i) + "\n" + txt.slice(i + 1); };
fs.writeFileSync(path.join(media, "captions.en.vtt"), "WEBVTT\n\n" + cues.map((c, i) => `${i + 1}\n${ts(c.a)} --> ${ts(Math.min(cues[i + 1]?.a ?? Infinity, Math.max(c.a + 0.8, c.z)))}\n${wrap(c.text)}\n`).join("\n"));

// films are rendered in light only now: when there is no dark encode, the dark slot plays the light film
const src = (th) => (fs.existsSync(path.join(media, `${th}-1080.mp4`)) ? th : "light");
const chapterAt = (t) => { let k = 0; chapters.forEach((c, i) => { if (t >= c.t) k = i; }); return k; };
const film = {
  id: SHORT ?? slug, kind: SHORT ? "short" : "lesson", lesson: lessonSlug,
  ...(opt("--track") ? { track: opt("--track") } : {}),
  duration: +total.toFixed(2),
  voice: `Gemini (Charon, Leda, Puck; Indian English)`,
  updated: new Date().toISOString().slice(0, 10),
  sources: Object.fromEntries(["light", "dark"].map((th) => [th, { 720: `${BASE}/${slug}/${src(th)}-720.mp4`, 1080: `${BASE}/${slug}/${src(th)}-1080.mp4` }])),
  poster: { light: `${BASE}/${slug}/poster-light.webp`, dark: `${BASE}/${slug}/poster-${src("dark")}.webp` },
  captions: { en: `${BASE}/${slug}/captions.en.vtt` },
  transcript: sentences.map((s) => ({ t: s.t, chapter: chapterAt(s.t), text: s.text })),
  chapters,
  ...(sync.length ? { sync } : {}),
  ...(predicts.length ? { predicts } : {}),
};
const outFile = path.join(REPO, "content/films", `${slug}.json`);
fs.writeFileSync(outFile, JSON.stringify(film, null, 2) + "\n");
console.log(`wrote ${path.relative(REPO, outFile)}: ${chapters.length} chapters, ${sentences.length} lines, ${cues.length} caption cues, ${sync.length} sync points, ${predicts.length} predicts, ${film.duration}s`);
