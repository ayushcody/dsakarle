# Gate 1 batch: tries

| Film | The idea | Chapters (frames) | Est. length | Predict pauses |
|---|---|---|---|---|
| tries/insert (short) | Walk the letters; reuse an edge that exists, create only what is missing. | The problem [0] · Build cat [1–11] · Share the start [12–30] · Dog and the totals [31–42] | 1:52 (112.4 s) | frame 11, `reuse-or-create`: "Is there already an edge for 'c' from the root?" (Yes: reuse it / No: create it) |
| tries/prefix-search (short; covers lesson tracks autocomplete and word-or-prefix) | Follow the prefix to one node, then collect every word below it. | The problem [0] · Follow the prefix [1–6] · Collect the words [7–9] · The result [10] | 1:15 (75.1 s) | frame 6, `is-word`: "We reached 'car'. Is 'car' a stored word or just a prefix?" (A stored word / Only a prefix) |
| tries (lesson) | Words that start the same share a path, so prefix queries cost a step per letter. | The question [—] · The picture [— (shape scene)] · Watch it run [insert 0–11, 12–19, 42; autocomplete 6–10] · Recognise it [—] · Traps [word-or-prefix 5–6] · Cost [—] · Your turn [—] | 4:03 (242.5 s) | frame 11 of insert, `reuse-or-create` (same question as the insert short) |

## tries/insert
| Beat | Chapter | Frames | Est. s | Opening line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 22.2 | Four words to store: cat, car, card and dog. |
| s02a | Build cat | 1–11 (predict 11) | 29.9 | Insert cat. |
| s03a | Share the start | 12–19 | 19.5 | Yes, reuse it. |
| s03b | Share the start | 20–30 | 19.9 | Now card, back at the root. |
| s04a | Dog and the totals | 31–42 | 21.0 | Last, dog. |

## tries/prefix-search
| Beat | Chapter | Frames | Est. s | Opening line |
|---|---|---|---|---|
| s01a | The problem | 0–0 | 16.8 | You type car, and your keyboard suggests card. |
| s02a | Follow the prefix | 1–6 (predict 6) | 26.0 | An edge c leaves the root, so some word starts with c. |
| s03a | Collect the words | 7–9 | 16.0 | A stored word. |
| s04a | The result | 10–10 | 16.4 | Done. |

## tries (lesson)
| Beat | Chapter | Frames | Est. s | Opening line |
|---|---|---|---|---|
| s01a | The question | — | 23.3 | Your phone's keyboard suggests cardigan the moment you type car. |
| s01b | The question | — | 19.1 | Tries show up wherever prefixes matter. |
| s02a | The picture | — | 21.8 | Picture a hiking trail with a signpost at every fork. |
| s02b | The picture | — (still: shape scene) | 18.3 | Here is that picture for cat, car, card and dog. |
| s03a | Watch it run | insert 0–11 (predict 11) | 30.3 | Let's insert cat. |
| s03b | Watch it run | insert 12–19 | 17.1 | Yes, reuse it. |
| s03c | Watch it run | insert 42 (20–41 fast-forwarded) | 16.4 | Fast-forward. |
| s03d | Watch it run | autocomplete 6–10 | 18.3 | The lesson has two more runs. |
| s04a | Recognise it | — | 16.8 | When do you reach for a trie? |
| s05a | Traps | word-or-prefix 5–6 | 17.1 | Watch the ring. |
| s06a | Cost | — | 21.4 | What does it cost? |
| s07a | Your turn | — | 22.6 | Let's recap. |

## Checker output (all PASS)
```
tries/insert (short): 5 beats, 1 predict pause(s), est. 112.4 s (1:52) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               56     22.2   
s02a      Build cat                  1–11              63     29.9   11 reuse-or-create
s03a      Share the start            12–19             49     19.5   
s03b      Share the start            20–30             50     19.9   
s04a      Dog and the totals         31–42             53     21.0   

chapters: The problem [0–0] · Build cat [1–11] · Share the start [12–30] · Dog and the totals [31–42]

PASS

tries/prefix-search (short): 4 beats, 1 predict pause(s), est. 75.1 s (1:15) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–0               42     16.8   
s02a      Follow the prefix          1–6               53     26.0   6 is-word
s03a      Collect the words          7–9               40     16.0   
s04a      The result                 10–10             41     16.4   

chapters: The problem [0–0] · Follow the prefix [1–6] · Collect the words [7–9] · The result [10–10]

PASS

tries (lesson): 12 beats, 1 predict pause(s), est. 242.5 s (4:02) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The question               —                 59     23.3   
s01b      The question               —                 48     19.1   
s02a      The picture                —                 55     21.8   
s02b      The picture                —                 46     18.3   
s03a      Watch it run               0–11              64     30.3   11 reuse-or-create
s03b      Watch it run               12–19             43     17.1   
s03c      Watch it run               42–42             41     16.4   
s03d      Watch it run               autocomplete 6–10    46     18.3   
s04a      Recognise it               —                 42     16.8   
s05a      Traps                      word-or-prefix 5–6    43     17.1   
s06a      Cost                       —                 54     21.4   
s07a      Your turn                  —                 57     22.6   

chapters: The question [—] · The picture [—] · Watch it run [0–42] · Recognise it [—] · Traps [5–6] · Cost [—] · Your turn [—]
WARN  beat s03c: skips frames 20–41 of insert

PASS
```

## Research
Verified (web search summaries only, hedged): tries used for autocomplete, spell checking, IP routing (Wikipedia Trie, opengenus, brilliant.org). Dropped: trie history/pronunciation, "every OS uses tries for routing", any size/memory statistics. Everything else comes from the site. See each film's research.md.

## Issues
- Lesson s03c fast-forwards insert frames 20–41 (checker warning only); the brief's "several frames per sentence" would have cost over 300 s in the lesson.
- Lesson tracks autocomplete and word-or-prefix share tracer tries/prefix-search; the short is the autocomplete preset (byte-identical trace). word-or-prefix (search "ca") is only seen in the lesson film's Traps beat, so it has no standalone short.
- No checker bugs found.
