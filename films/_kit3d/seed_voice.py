"""seed_voice.py <gemini-api work dir> <inbox dir>: clips already in the inbox (AI Studio takes) are kept, so
voice_short.sh asks the API only for missing beats, or beats named with --force."""
import json, shutil, sys
from pathlib import Path

W, I = map(Path, sys.argv[1:])
m = W / "audio/manifest.json"
man = json.loads(m.read_text()) if m.exists() else {}
for s in json.loads((W / "storyboard.json").read_text())["scenes"]:
    for b in s["beats"]:
        src, dst = I / f"{b['id']}.wav", W / "audio" / f"{b['id']}.wav"
        if src.exists() and not dst.exists():
            shutil.copy(src, dst)
            man[b["id"]] = {"file": f"audio/{b['id']}.wav", "speaker": b.get("speaker") or "narrator", "text": b["narration"],
                            "duration_s": 0, "scene_len_s": 0, "wpm": 0, "source": "ai-studio"}
m.write_text(json.dumps(man, indent=2, ensure_ascii=False))
