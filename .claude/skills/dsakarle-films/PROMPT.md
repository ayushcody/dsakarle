# Prompts for the DSA Karle lesson films (cinematic v2)

Paste one prompt into a Claude Code chat opened in this repo. The skill `dsakarle-films` loads from `.claude/skills/`.
Each prompt stops at the approval gates: storyboard → look test → keyframes → render.
The plan for every film is `references/series-plan.md`; the format and quality bar are `references/cinematic-lesson-film.md`.
The earlier flat-format prompts are in git history.

---

## Prompt 0: the kit and the voice (run once, before any film)

```
/dsakarle-films

Set up the cinematic lesson-film kit. Read the skill, references/cinematic-lesson-film.md and references/series-plan.md first.

1. Voice lock: the narrator is Charon with the Indian English "narrator" block (already recorded in
   references/cinematic-lesson-film.md). Put both in a storyboard template in films/_kit3d.
   Give Tara (Leda) and Arjun (Puck) Indian English profiles, make one 20 s sample of each, and transcribe them.
2. Extract films/_kit3d/ from films/_lessons/trapping-rain-water/3d (scenes/lib.js, scenes/cine.js, build.mjs, cue system):
   studio, cinematic post, sky and weather, water, village, cast (tara(), arjun() with ≥ 36 px name pills, no
   placeholder plates), cards, HUD zones, pin() with a 40 px minimum, and bloom limited to emissive 3D.
   Add an optional ambience/SFX track to the build with ducking under the voice (rules in the reference).
3. Add tools: films/_kit3d/board.py (keyframe board, plus a 640×360 phone board and a grayscale board) and
   films/_kit3d/encode.sh (1080p CRF 21 -tune film, 720p, 480p, poster).
4. Port Trapping Rain Water onto the kit as the proof: rebuild it, fix every "Lessons from TRW" item, and show me
   before/after keyframes in both themes. STOP and wait for my yes before rendering.
No commits or pushes unless I ask.
```

---

## Prompt B: a whole path at once (after Prompt 0 is approved)

```
/dsakarle-films

Make the cinematic lesson films for the <PATH> path (lessons listed in references/series-plan.md), following
references/cinematic-lesson-film.md and the plan entry for each film. Use films/_kit3d unchanged; one agent per film,
at most 5 at once. Research every extra claim on the web (primary sources) and write verified_facts.md for each.
Gate 1: one storyboard table for the whole path. STOP.
Gate 1.5: 3 look-test frames per film, both themes. STOP.
Gate 2: keyframe, phone-test and grayscale boards per film. STOP.
After my yes: render light and dark, run QA until RESULT PASS, check frames, encode the ladder, write
content/films/<slug>.json, and update films/STATUS.md. No commits unless I ask.
```

---

## One prompt per film

Each one makes a single film. Replace nothing; paste as is.

### 1. arrays — "The Locker Corridor" (Foundations)
```
/dsakarle-films

Make the cinematic lesson film for "arrays": plan entry 1 in references/series-plan.md ("The Locker Corridor"),
format and quality bar in references/cinematic-lesson-film.md, kit films/_kit3d. Read content/topics/arrays.json and
films/_lessons/arrays/ (data/, research.md) first; every on-screen value comes from its trace.json or code/examples.py.
Open with the "what you need first" tools for its prerequisites, keep the plan's signature moment, and use Tara and Arjun.
Stop at each gate: storyboard → look test → keyframes (with phone and grayscale boards) → render only after my yes.
Then QA (RESULT PASS), frame check, encode ladder, content/films/arrays.json, films/STATUS.md. No commits unless I ask.
```

### 2. vectors — "Moving House" (Foundations)
```
/dsakarle-films

Make the cinematic lesson film for "vectors": plan entry 2 in references/series-plan.md ("Moving House"),
format and quality bar in references/cinematic-lesson-film.md, kit films/_kit3d. Read content/topics/vectors.json and
films/_lessons/vectors/ (data/, research.md) first; every on-screen value comes from its trace.json or code/examples.py.
Open with the "what you need first" tools for its prerequisites, keep the plan's signature moment, and use Tara and Arjun.
Stop at each gate: storyboard → look test → keyframes (with phone and grayscale boards) → render only after my yes.
Then QA (RESULT PASS), frame check, encode ladder, content/films/vectors.json, films/STATUS.md. No commits unless I ask.
```

### 3. strings — "The Letter Tiles" (Foundations)
```
/dsakarle-films

Make the cinematic lesson film for "strings": plan entry 3 in references/series-plan.md ("The Letter Tiles"),
format and quality bar in references/cinematic-lesson-film.md, kit films/_kit3d. Read content/topics/strings.json and
films/_lessons/strings/ (data/, research.md) first; every on-screen value comes from its trace.json or code/examples.py.
Open with the "what you need first" tools for its prerequisites, keep the plan's signature moment, and use Tara and Arjun.
Stop at each gate: storyboard → look test → keyframes (with phone and grayscale boards) → render only after my yes.
Then QA (RESULT PASS), frame check, encode ladder, content/films/strings.json, films/STATUS.md. No commits unless I ask.
```

### 4. linked-lists — "The Treasure Hunt Train" (Foundations)
```
/dsakarle-films

Make the cinematic lesson film for "linked-lists": plan entry 4 in references/series-plan.md ("The Treasure Hunt Train"),
format and quality bar in references/cinematic-lesson-film.md, kit films/_kit3d. Read content/topics/linked-lists.json and
films/_lessons/linked-lists/ (data/, research.md) first; every on-screen value comes from its trace.json or code/examples.py.
Open with the "what you need first" tools for its prerequisites, keep the plan's signature moment, and use Tara and Arjun.
Stop at each gate: storyboard → look test → keyframes (with phone and grayscale boards) → render only after my yes.
Then QA (RESULT PASS), frame check, encode ladder, content/films/linked-lists.json, films/STATUS.md. No commits unless I ask.
```

### 5. stacks — "The Canteen Plates" (Foundations)
```
/dsakarle-films

Make the cinematic lesson film for "stacks": plan entry 5 in references/series-plan.md ("The Canteen Plates"),
format and quality bar in references/cinematic-lesson-film.md, kit films/_kit3d. Read content/topics/stacks.json and
films/_lessons/stacks/ (data/, research.md) first; every on-screen value comes from its trace.json or code/examples.py.
Open with the "what you need first" tools for its prerequisites, keep the plan's signature moment, and use Tara and Arjun.
Stop at each gate: storyboard → look test → keyframes (with phone and grayscale boards) → render only after my yes.
Then QA (RESULT PASS), frame check, encode ladder, content/films/stacks.json, films/STATUS.md. No commits unless I ask.
```

### 6. queues — "The Ticket Counter & the Sushi Belt" (Foundations)
```
/dsakarle-films

Make the cinematic lesson film for "queues": plan entry 6 in references/series-plan.md ("The Ticket Counter & the Sushi Belt"),
format and quality bar in references/cinematic-lesson-film.md, kit films/_kit3d. Read content/topics/queues.json and
films/_lessons/queues/ (data/, research.md) first; every on-screen value comes from its trace.json or code/examples.py.
Open with the "what you need first" tools for its prerequisites, keep the plan's signature moment, and use Tara and Arjun.
Stop at each gate: storyboard → look test → keyframes (with phone and grayscale boards) → render only after my yes.
Then QA (RESULT PASS), frame check, encode ladder, content/films/queues.json, films/STATUS.md. No commits unless I ask.
```

### 7. hash-maps — "The Library Rule" (Foundations)
```
/dsakarle-films

Make the cinematic lesson film for "hash-maps": plan entry 7 in references/series-plan.md ("The Library Rule"),
format and quality bar in references/cinematic-lesson-film.md, kit films/_kit3d. Read content/topics/hash-maps.json and
films/_lessons/hash-maps/ (data/, research.md) first; every on-screen value comes from its trace.json or code/examples.py.
Open with the "what you need first" tools for its prerequisites, keep the plan's signature moment, and use Tara and Arjun.
Stop at each gate: storyboard → look test → keyframes (with phone and grayscale boards) → render only after my yes.
Then QA (RESULT PASS), frame check, encode ladder, content/films/hash-maps.json, films/STATUS.md. No commits unless I ask.
```

### 8. two-pointers — "The Gift Card" (Core Patterns)
```
/dsakarle-films

Make the cinematic lesson film for "two-pointers": plan entry 8 in references/series-plan.md ("The Gift Card"),
format and quality bar in references/cinematic-lesson-film.md, kit films/_kit3d. Read content/topics/two-pointers.json and
films/_lessons/two-pointers/ (data/, research.md) first; every on-screen value comes from its trace.json or code/examples.py.
Open with the "what you need first" tools for its prerequisites, keep the plan's signature moment, and use Tara and Arjun.
Stop at each gate: storyboard → look test → keyframes (with phone and grayscale boards) → render only after my yes.
Then QA (RESULT PASS), frame check, encode ladder, content/films/two-pointers.json, films/STATUS.md. No commits unless I ask.
```

### 9. sliding-window — "The Train Window" (Core Patterns)
```
/dsakarle-films

Make the cinematic lesson film for "sliding-window": plan entry 9 in references/series-plan.md ("The Train Window"),
format and quality bar in references/cinematic-lesson-film.md, kit films/_kit3d. Read content/topics/sliding-window.json and
films/_lessons/sliding-window/ (data/, research.md) first; every on-screen value comes from its trace.json or code/examples.py.
Open with the "what you need first" tools for its prerequisites, keep the plan's signature moment, and use Tara and Arjun.
Stop at each gate: storyboard → look test → keyframes (with phone and grayscale boards) → render only after my yes.
Then QA (RESULT PASS), frame check, encode ladder, content/films/sliding-window.json, films/STATUS.md. No commits unless I ask.
```

### 10. fast-and-slow-pointers — "The Hare and the Tortoise Track" (Core Patterns)
```
/dsakarle-films

Make the cinematic lesson film for "fast-and-slow-pointers": plan entry 10 in references/series-plan.md ("The Hare and the Tortoise Track"),
format and quality bar in references/cinematic-lesson-film.md, kit films/_kit3d. Read content/topics/fast-and-slow-pointers.json and
films/_lessons/fast-and-slow-pointers/ (data/, research.md) first; every on-screen value comes from its trace.json or code/examples.py.
Open with the "what you need first" tools for its prerequisites, keep the plan's signature moment, and use Tara and Arjun.
Stop at each gate: storyboard → look test → keyframes (with phone and grayscale boards) → render only after my yes.
Then QA (RESULT PASS), frame check, encode ladder, content/films/fast-and-slow-pointers.json, films/STATUS.md. No commits unless I ask.
```

### 11. prefix-sum — "The Odometer" (Core Patterns)
```
/dsakarle-films

Make the cinematic lesson film for "prefix-sum": plan entry 11 in references/series-plan.md ("The Odometer"),
format and quality bar in references/cinematic-lesson-film.md, kit films/_kit3d. Read content/topics/prefix-sum.json and
films/_lessons/prefix-sum/ (data/, research.md) first; every on-screen value comes from its trace.json or code/examples.py.
Open with the "what you need first" tools for its prerequisites, keep the plan's signature moment, and use Tara and Arjun.
Stop at each gate: storyboard → look test → keyframes (with phone and grayscale boards) → render only after my yes.
Then QA (RESULT PASS), frame check, encode ladder, content/films/prefix-sum.json, films/STATUS.md. No commits unless I ask.
```

### 12. binary-search — "Guess My Number" (Core Patterns)
```
/dsakarle-films

Make the cinematic lesson film for "binary-search": plan entry 12 in references/series-plan.md ("Guess My Number"),
format and quality bar in references/cinematic-lesson-film.md, kit films/_kit3d. Read content/topics/binary-search.json and
films/_lessons/binary-search/ (data/, research.md) first; every on-screen value comes from its trace.json or code/examples.py.
Open with the "what you need first" tools for its prerequisites, keep the plan's signature moment, and use Tara and Arjun.
Stop at each gate: storyboard → look test → keyframes (with phone and grayscale boards) → render only after my yes.
Then QA (RESULT PASS), frame check, encode ladder, content/films/binary-search.json, films/STATUS.md. No commits unless I ask.
```

### 13. searching — "Phone vs Drawer" (Core Patterns)
```
/dsakarle-films

Make the cinematic lesson film for "searching": plan entry 13 in references/series-plan.md ("Phone vs Drawer"),
format and quality bar in references/cinematic-lesson-film.md, kit films/_kit3d. Read content/topics/searching.json and
films/_lessons/searching/ (data/, research.md) first; every on-screen value comes from its trace.json or code/examples.py.
Open with the "what you need first" tools for its prerequisites, keep the plan's signature moment, and use Tara and Arjun.
Stop at each gate: storyboard → look test → keyframes (with phone and grayscale boards) → render only after my yes.
Then QA (RESULT PASS), frame check, encode ladder, content/films/searching.json, films/STATUS.md. No commits unless I ask.
```

### 14. sorting — "Cards in Hand, Papers on the Desk" (Core Patterns)
```
/dsakarle-films

Make the cinematic lesson film for "sorting": plan entry 14 in references/series-plan.md ("Cards in Hand, Papers on the Desk"),
format and quality bar in references/cinematic-lesson-film.md, kit films/_kit3d. Read content/topics/sorting.json and
films/_lessons/sorting/ (data/, research.md) first; every on-screen value comes from its trace.json or code/examples.py.
Open with the "what you need first" tools for its prerequisites, keep the plan's signature moment, and use Tara and Arjun.
Stop at each gate: storyboard → look test → keyframes (with phone and grayscale boards) → render only after my yes.
Then QA (RESULT PASS), frame check, encode ladder, content/films/sorting.json, films/STATUS.md. No commits unless I ask.
```

### 15. recursion — "The Russian Dolls" (Recursion, Trees & Graphs)
```
/dsakarle-films

Make the cinematic lesson film for "recursion": plan entry 15 in references/series-plan.md ("The Russian Dolls"),
format and quality bar in references/cinematic-lesson-film.md, kit films/_kit3d. Read content/topics/recursion.json and
films/_lessons/recursion/ (data/, research.md) first; every on-screen value comes from its trace.json or code/examples.py.
Open with the "what you need first" tools for its prerequisites, keep the plan's signature moment, and use Tara and Arjun.
Stop at each gate: storyboard → look test → keyframes (with phone and grayscale boards) → render only after my yes.
Then QA (RESULT PASS), frame check, encode ladder, content/films/recursion.json, films/STATUS.md. No commits unless I ask.
```

### 16. trees — "The Family Tree in the Forest" (Recursion, Trees & Graphs)
```
/dsakarle-films

Make the cinematic lesson film for "trees": plan entry 16 in references/series-plan.md ("The Family Tree in the Forest"),
format and quality bar in references/cinematic-lesson-film.md, kit films/_kit3d. Read content/topics/trees.json and
films/_lessons/trees/ (data/, research.md) first; every on-screen value comes from its trace.json or code/examples.py.
Open with the "what you need first" tools for its prerequisites, keep the plan's signature moment, and use Tara and Arjun.
Stop at each gate: storyboard → look test → keyframes (with phone and grayscale boards) → render only after my yes.
Then QA (RESULT PASS), frame check, encode ladder, content/films/trees.json, films/STATUS.md. No commits unless I ask.
```

### 17. bst — "Higher or Lower Doors" (Recursion, Trees & Graphs)
```
/dsakarle-films

Make the cinematic lesson film for "bst": plan entry 17 in references/series-plan.md ("Higher or Lower Doors"),
format and quality bar in references/cinematic-lesson-film.md, kit films/_kit3d. Read content/topics/bst.json and
films/_lessons/bst/ (data/, research.md) first; every on-screen value comes from its trace.json or code/examples.py.
Open with the "what you need first" tools for its prerequisites, keep the plan's signature moment, and use Tara and Arjun.
Stop at each gate: storyboard → look test → keyframes (with phone and grayscale boards) → render only after my yes.
Then QA (RESULT PASS), frame check, encode ladder, content/films/bst.json, films/STATUS.md. No commits unless I ask.
```

### 18. heaps — "The Emergency Room" (Recursion, Trees & Graphs)
```
/dsakarle-films

Make the cinematic lesson film for "heaps": plan entry 18 in references/series-plan.md ("The Emergency Room"),
format and quality bar in references/cinematic-lesson-film.md, kit films/_kit3d. Read content/topics/heaps.json and
films/_lessons/heaps/ (data/, research.md) first; every on-screen value comes from its trace.json or code/examples.py.
Open with the "what you need first" tools for its prerequisites, keep the plan's signature moment, and use Tara and Arjun.
Stop at each gate: storyboard → look test → keyframes (with phone and grayscale boards) → render only after my yes.
Then QA (RESULT PASS), frame check, encode ladder, content/films/heaps.json, films/STATUS.md. No commits unless I ask.
```

### 19. tries — "The Signpost Trail" (Recursion, Trees & Graphs)
```
/dsakarle-films

Make the cinematic lesson film for "tries": plan entry 19 in references/series-plan.md ("The Signpost Trail"),
format and quality bar in references/cinematic-lesson-film.md, kit films/_kit3d. Read content/topics/tries.json and
films/_lessons/tries/ (data/, research.md) first; every on-screen value comes from its trace.json or code/examples.py.
Open with the "what you need first" tools for its prerequisites, keep the plan's signature moment, and use Tara and Arjun.
Stop at each gate: storyboard → look test → keyframes (with phone and grayscale boards) → render only after my yes.
Then QA (RESULT PASS), frame check, encode ladder, content/films/tries.json, films/STATUS.md. No commits unless I ask.
```

### 20. graphs — "The Course Map" (Recursion, Trees & Graphs)
```
/dsakarle-films

Make the cinematic lesson film for "graphs": plan entry 20 in references/series-plan.md ("The Course Map"),
format and quality bar in references/cinematic-lesson-film.md, kit films/_kit3d. Read content/topics/graphs.json and
films/_lessons/graphs/ (data/, research.md) first; every on-screen value comes from its trace.json or code/examples.py.
Open with the "what you need first" tools for its prerequisites, keep the plan's signature moment, and use Tara and Arjun.
Stop at each gate: storyboard → look test → keyframes (with phone and grayscale boards) → render only after my yes.
Then QA (RESULT PASS), frame check, encode ladder, content/films/graphs.json, films/STATUS.md. No commits unless I ask.
```

### 21. bfs-dfs — "The Rumour and the Maze" (Recursion, Trees & Graphs)
```
/dsakarle-films

Make the cinematic lesson film for "bfs-dfs": plan entry 21 in references/series-plan.md ("The Rumour and the Maze"),
format and quality bar in references/cinematic-lesson-film.md, kit films/_kit3d. Read content/topics/bfs-dfs.json and
films/_lessons/bfs-dfs/ (data/, research.md) first; every on-screen value comes from its trace.json or code/examples.py.
Open with the "what you need first" tools for its prerequisites, keep the plan's signature moment, and use Tara and Arjun.
Stop at each gate: storyboard → look test → keyframes (with phone and grayscale boards) → render only after my yes.
Then QA (RESULT PASS), frame check, encode ladder, content/films/bfs-dfs.json, films/STATUS.md. No commits unless I ask.
```

### 22. greedy — "One Meeting Room" (Optimization)
```
/dsakarle-films

Make the cinematic lesson film for "greedy": plan entry 22 in references/series-plan.md ("One Meeting Room"),
format and quality bar in references/cinematic-lesson-film.md, kit films/_kit3d. Read content/topics/greedy.json and
films/_lessons/greedy/ (data/, research.md) first; every on-screen value comes from its trace.json or code/examples.py.
Open with the "what you need first" tools for its prerequisites, keep the plan's signature moment, and use Tara and Arjun.
Stop at each gate: storyboard → look test → keyframes (with phone and grayscale boards) → render only after my yes.
Then QA (RESULT PASS), frame check, encode ladder, content/films/greedy.json, films/STATUS.md. No commits unless I ask.
```

### 23. dynamic-programming — "The Fort Stairs" (Optimization)
```
/dsakarle-films

Make the cinematic lesson film for "dynamic-programming": plan entry 23 in references/series-plan.md ("The Fort Stairs"),
format and quality bar in references/cinematic-lesson-film.md, kit films/_kit3d. Read content/topics/dynamic-programming.json and
films/_lessons/dynamic-programming/ (data/, research.md) first; every on-screen value comes from its trace.json or code/examples.py.
Open with the "what you need first" tools for its prerequisites, keep the plan's signature moment, and use Tara and Arjun.
Stop at each gate: storyboard → look test → keyframes (with phone and grayscale boards) → render only after my yes.
Then QA (RESULT PASS), frame check, encode ladder, content/films/dynamic-programming.json, films/STATUS.md. No commits unless I ask.
```
