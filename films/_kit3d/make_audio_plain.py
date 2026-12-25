"""learn-video's make_audio.py, with the request gemini-3.8-flash-tts reads exactly (tested 2026-12-22).

    python3 films/_kit3d/make_audio_plain.py <dir> [--force s03a ...]

With a style prompt in front of the text the model now reads the directions aloud, says lines twice or adds its own
sentences (8 of 10 takes in linked-lists__reverse). The text alone with languageCode en-IN was exact. So only the request
changes here: key rotation, WAV decoding, clean, loudnorm, edge check and manifest are gemini_tts.py / make_audio.py as
they are. Transcripts are local, so the Gemini quota goes to the voice.
"""
import base64, json, os, runpy, sys, urllib.error, urllib.request

SCRIPTS = os.path.expanduser("~/.claude/skills/learn-video/scripts")
sys.path.insert(0, SCRIPTS)
import gemini_tts as g  # noqa: E402


def request(text, voice, model, key, style=None):
    body = {"contents": [{"parts": [{"text": text}]}],
            "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {
                "languageCode": "en-IN", "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                                 data=json.dumps(body).encode(),
                                 headers={"x-goog-api-key": key, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            data = json.load(r)
    except urllib.error.HTTPError as e:
        msg = e.read().decode(errors="ignore")
        if e.code == 429 and "PerDay" in msg:   # this key is done until midnight Pacific: drop it, don't wait on it
            raise g.GeminiHTTPError(403, "DAILY LIMIT, API key not valid until midnight Pacific") from None
        raise g.GeminiHTTPError(e.code, msg) from None
    inline = next(p["inlineData"] for p in data["candidates"][0]["content"]["parts"] if "inlineData" in p)
    return base64.b64decode(inline["data"]), inline.get("mimeType", "")


g._request = request
g.transcribe = g.transcribe_local
sys.argv[0] = os.path.join(SCRIPTS, "make_audio.py")
runpy.run_path(sys.argv[0], run_name="__main__")
