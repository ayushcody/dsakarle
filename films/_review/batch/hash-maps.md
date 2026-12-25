# Gate 1: hash-maps batch

Estimates from `node films/_kit/check-storyboard.mjs <film_dir>` (155 wpm, +0.5 s per beat, +5 s per predict). All three PASS.

| Film | The idea | Chapters (title + frame range) | Est. length | Predict pauses (frame, tag, question) |
|---|---|---|---|---|
| hash-maps/put-get (short) | The key names its bucket; collisions chain and only the same key replaces. | The problem [0-2] · Collisions [3-5] · Chain or replace [6-10] · Get [11-14] · Missing and cost [15-18] | 1:45 (105.4 s) | frame 5, `collision`: "17 lands in bucket 2, where 12 already lives. What happens?" (Chain it after 12 / Overwrite 12) |
| hash-maps/two-sum (short) | Look the partner up in the map, then store: one pass. | The problem [0-3] · Look, then store [4-13] · The pair [14-16] · Cost [-] | 1:36 (96.4 s) | frame 13, `seen-it`: "Need 9 - 6 = 3. Is 3 in the map?" (Yes / No) |
| hash-maps (lesson) | Compute the place instead of searching: a hash function sends a key to one small bucket. | The question [-] · The picture [- / shape scene] · Watch it run [put-get 0-18] · Recognise it [-] · Traps [-] · Cost [-] · Your turn [-] | 4:25 (264.5 s) | frame 5 of `put-get`, `collision`: same question as above |


## hash-maps/put-get

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–2 | 21.0 | A hash map finds things without searching. |
| s02a | Collisions | 3–5 (predict at 5) | 24.1 | Next, put 8. |
| s03a | Chain or replace | 6–10 | 21.0 | It chains. |
| s04a | Get | 11–14 | 18.7 | Now get 17. |
| s05a | Missing and cost | 15–18 | 20.6 | Last, get 22. |

## hash-maps/two-sum

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The problem | 0–3 | 24.5 | Find two numbers that add up to 9. |
| s02a | Look, then store | 4–13 (predict at 13) | 33.4 | Same three moves, faster. |
| s03a | The pair | 14–16 | 18.3 | Yes. |
| s04a | Cost | — | 20.2 | What does it cost? |

## hash-maps

| Beat id | Chapter | Frames | Est. s | Opening narration line |
|---|---|---|---|---|
| s01a | The question | — | 26.4 | A library holds 1,000,000 books. |
| s01b | The question | — | 19.1 | Here's the idea. |
| s01c | The question | — | 16.0 | Hash maps show up everywhere. |
| s02a | The picture | — | 27.2 | Picture a library with one rule: do a little arithmetic on the title, and the answer is the shelf number. |
| s02b | The picture | — | 19.5 | Now the real picture: 5 buckets. |
| s03a | Watch it run | 0–5 (predict at 5) | 29.5 | Let's run put and get. |
| s03b | Watch it run | 6–10 | 17.5 | It chains. |
| s03c | Watch it run | 11–18 | 22.2 | Now get 17. |
| s04a | Recognise it | — | 22.2 | Reach for a hash map when you hear 'have I seen this before', when you count how often things appear, or when each item needs a partner you can name exactly. |
| s05a | Traps | — | 21.0 | Watch for traps. |
| s06a | Cost | — | 21.4 | What does it cost? |
| s07a | Your turn | — | 22.2 | Let's recap. |

## Checker output

```
hash-maps/put-get (short): 5 beats, 1 predict pause(s), est. 105.4 s (1:45) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–2               53     21.0   
s02a      Collisions                 3–5               48     24.1   5 collision
s03a      Chain or replace           6–10              53     21.0   
s04a      Get                        11–14             47     18.7   
s05a      Missing and cost           15–18             52     20.6   

chapters: The problem [0–2] · Collisions [3–5] · Chain or replace [6–10] · Get [11–14] · Missing and cost [15–18]

PASS
```

```
hash-maps/two-sum (short): 4 beats, 1 predict pause(s), est. 96.4 s (1:36) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The problem                0–3               62     24.5   
s02a      Look, then store           4–13              72     33.4   13 seen-it
s03a      The pair                   14–16             46     18.3   
s04a      Cost                       —                 51     20.2   

chapters: The problem [0–3] · Look, then store [4–13] · The pair [14–16] · Cost [—]

PASS
```

```
hash-maps (lesson): 12 beats, 1 predict pause(s), est. 264.2 s (4:24) at 155 wpm

beat      chapter                    frames         words   est. s   predict
s01a      The question               —                 67     26.4   
s01b      The question               —                 48     19.1   
s01c      The question               —                 40     16.0   
s02a      The picture                —                 69     27.2   
s02b      The picture                —                 49     19.5   
s03a      Watch it run               0–5               62     29.5   5 collision
s03b      Watch it run               6–10              44     17.5   
s03c      Watch it run               11–18             56     22.2   
s04a      Recognise it               —                 56     22.2   
s05a      Traps                      —                 53     21.0   
s06a      Cost                       —                 54     21.4   
s07a      Your turn                  —                 56     22.2   

chapters: The question [—] · The picture [—] · Watch it run [0–18] · Recognise it [—] · Traps [—] · Cost [—] · Your turn [—]

PASS
```

## Research
- Verified: Python dict and set are hash tables (lesson s01c); sources in `films/_lessons/hash-maps/research.md`. Search summaries only.
- Dropped: Redis keyspace as a hash table; caches/databases/compilers as users (unverified).
- The shorts make no outside claims.

## Issues
- No checker bugs hit. Notes: the checker's number pool ignores hash-map scenes (no cells), so numbers come from `say`/vars/result or declared `numbers_ok`; fine here. "one"/"two" number words count as numbers, so narration avoids them or declares a source.
- Lesson film skips no frames; the two-sum track is one sentence, no frames shown.
- All shorts are under 120 s; none needed the 150 s allowance.
