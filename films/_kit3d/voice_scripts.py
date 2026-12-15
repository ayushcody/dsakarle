"""Write ready-to-record voice-over scripts for the user (Google AI Studio → Generate speech), one Markdown file per film.

    python3 films/_kit3d/voice_scripts.py [slug|slug=film_dir ...]     (default: every films/_lessons/*/3d with a storyboard)

Writes films/_review/voice-scripts/<slug>.md and README.md. Only beats without a valid clip are listed (no
audio/<beat>.wav, or the clip was recorded for older text). Each line has a complete "style instructions" block for
its speaker (profile, accent, style, pace, plus the beat's own "delivery" note) and the exact text to paste.
Recordings go to films/_review/voice-scripts/inbox/<slug>/<beat>.wav; import them with import_voice.py.
"""
import json, sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
OUT = REPO / "films/_review/voice-scripts"
ORDER = ["arrays", "vectors", "strings", "linked-lists", "stacks", "queues", "hash-maps", "two-pointers", "sliding-window",
         "fast-and-slow-pointers", "prefix-sum", "binary-search", "searching", "sorting", "recursion", "trees", "bst", "heaps",
         "tries", "graphs", "bfs-dfs", "greedy", "dynamic-programming"]
DEFAULT_DIR = {"sliding-window": "films/_lessons/sliding-window/3d-v2"}

films = []
for a in sys.argv[1:] or ORDER:
    slug, _, d = a.partition("=")
    d = REPO / (d or DEFAULT_DIR.get(slug, f"films/_lessons/{slug}/3d"))
    if (d / "storyboard.json").exists():
        films.append((slug, d))

def style(prof, notes, delivery):
    s = prof.strip() + "\n" + notes.strip()
    return s + (f"\nThis line: {delivery.strip()}" if delivery else "")

rows = []
for slug, d in films:
    sb = json.loads((d / "storyboard.json").read_text())
    if sb.get("voice") != "Charon" or "characters" not in sb:
        continue  # not a v2 film
    man = json.loads((d / "audio/manifest.json").read_text()) if (d / "audio/manifest.json").exists() else {}
    nr, chs = sb.get("narrator", {}), sb.get("characters", {})
    who = {"Narrator": ("Charon", nr.get("profile", ""), nr.get("notes", ""))}
    who.update({k: (v["voice"], v["profile"], v.get("notes", "")) for k, v in chs.items()})
    todo = [(s["title"], b) for s in sb["scenes"] for b in s["beats"]
            if not ((d / "audio" / f"{b['id']}.wav").exists() and man.get(b["id"], {}).get("text") == b["narration"])]
    total = sum(len(s["beats"]) for s in sb["scenes"])
    rows.append((sb.get("title", slug), slug, len(todo), total))
    L = [f"# {sb.get('title', slug)}: voice-over scripts", "",
         f"**{len(todo)} of {total} clips to record.** Save each as `films/_review/voice-scripts/inbox/{slug}/<beat>.wav` (the name in each heading).", "",
         "In Google AI Studio → **Generate speech**: model `gemini-3.8-flash-tts`, single speaker, pick the **voice** in the heading. "
         "Paste the *Style instructions* block into the style field and the *Text* block into the text box. Don't paste headings or beat ids. "
         "If a take sounds rushed, flat, or reads the instructions aloud, just generate it again.", ""]
    for title, b in todo:
        sp = b.get("speaker") if b.get("speaker") in chs else "Narrator"
        v, prof, notes = who[sp]
        L += [f"## {b['id']}.wav · {sp} · voice **{v}** · _{title}_", "", "Style instructions:", "```text", style(prof, notes, b.get("delivery")), "```",
              "Text:", "```text", b["narration"].strip(), "```", ""]
    (OUT / f"{slug}.md").write_text("\n".join(L))
    (OUT / "inbox" / slug).mkdir(parents=True, exist_ok=True)

R = ["# Voice-over scripts", "", "Record in Google AI Studio (Gemini TTS) and drop the files in `inbox/<film>/<beat>.wav` (WAV or MP3, raw downloads are fine). "
     "I clean every clip (data chunk only, trim, fades, two-pass loudnorm to −16 LUFS, edge check), transcribe and diff it, and finish the film.", "",
     "| Film | Script | To record | Beats |", "|---|---|---|---|"]
READY = set((OUT / "ready.txt").read_text().split()) if (OUT / "ready.txt").exists() else set()
R[-2:] = ["| Film | Script | Status | To record | Beats |", "|---|---|---|---|---|"]
R += [f"| {t} | [{s}.md]({s}.md) | {'✅ record now' if s in READY else '⏳ still changing'} | {n} | {tot} |" for t, s, n, tot in rows]
R += [f"| **Ready now** | | | **{sum(r[2] for r in rows if r[1] in READY)}** | |"]
R.insert(2, "Record only the films marked ✅. The others are still being written and their lines may change. `ready.txt` lists the locked films.\n")
if not sys.argv[1:]:
    (OUT / "README.md").write_text("\n".join(R) + "\n")  # only a full run rewrites the index
print("\n".join(R[4:]))
