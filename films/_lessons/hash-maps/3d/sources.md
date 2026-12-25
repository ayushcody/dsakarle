# Sources (Hash Maps & Sets film)

Primary documentation opened and read (2026-12-07):
- Python glossary, "hashable": https://docs.python.org/3/glossary.html (hash never changes during an object's lifetime; lists and dicts are not hashable, so they can't be dict keys or set members)
- Java SE 8, `String.hashCode()`: https://docs.oracle.com/javase/8/docs/api/java/lang/String.html (the multiply-by-31 polynomial the film's "little arithmetic" machine uses)
- Java SE 8, `HashMap`: https://docs.oracle.com/javase/8/docs/api/java/util/HashMap.html (no ordering guarantee; constant time for get/put assuming good dispersion; default load factor 0.75 and rehash to about twice the buckets)

The site's own content:
- `content/topics/hash-maps.json` (hook, mentalModel, shape, stage tracks, recognise, examples, template, conceptQuiz)
- `content/topics/arrays.json` (the locker callback)
- `films/_lessons/hash-maps/data/put-get/trace.json`, `data/two-sum/trace.json` (the site's tracers)

Media: no third-party audio, images or fonts beyond the kit's (Inter, JetBrains Mono, Caveat, Fraunces in `films/_kit3d/assets/fonts`).
Voice: Gemini TTS (Charon narrator, Leda for Tara) via `make_audio.py`. No ambience or SFX in this film.
