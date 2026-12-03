# Research: queues (lesson film)

Data: `data/lesson.json` and `data/{circular,window-max}/trace.json`. Main track `circular` (`queues/enqueue-dequeue`, 6 slots, 11 frames, predict at frame 0, tag `where-back-goes`). `window-max` gets one sentence (its own short). Checked by `node films/_kit/check-storyboard.mjs films/_lessons/queues`; non-trace numbers are in `numbers_ok` with `from` paths into lesson.json.

## Already made by the site
| Narration | Source |
|---|---|
| Printer, 20 jobs, slide jobs 2 to 20, 19 moves; markers not jobs; wrap to box 0 | `hook` |
| Ticket counter, sushi belt with 6 spots, "only the markers move" | `mentalModel.metaphor`, `mentalModel.click` |
| Shape: 6 slots 8,3,empty,2,7,5, front slot 3, back slot 1, callouts | `shape` |
| Use when / not when (order of arrival, BFS, expiry from front; stack; heap) | `recognise` |
| Trap 1: full and empty look alike, keep a size counter | `template.notes[1]`, `conceptQuiz[2]` |
| Trap 2: never `list.pop(0)`, use `collections.deque` | `template.notes[3]` |
| O(1) per op, O(k) space, window max O(n) (each index pushed once, popped at most once) | `template.time/space`, `template.notes[4]`, `examples[2]` |
| Self-test: no shifting after dequeue | `conceptQuiz[1]` |

## Claims the site does not make (verified on the web)
| # | Claim | Beat | Status | Sources |
|---|---|---|---|---|
| 1 | "Audio, serial and network drivers use a fixed ring of slots, with a writer at the tail and a reader at the head." | s01c | Verified, hedged ("show up inside real systems"). Circular buffers are described as FIFO buffers in audio, serial and network drivers. | https://www.wikipedia.com/wiki/Ring_buffer · https://fuchsia.googlesource.com/fuchsia/+/HEAD/docs/development/audio/ring_buffer.md · https://dpdk.readthedocs.io/en/v17.02/prog_guide/ring_lib.html · https://www.cs.purdue.edu/homes/comer/xinu/page-291.pdf |
| 2 | "Many everyday libraries do the same thing with a queue." | s01c | Supported by the site's own `mentalModel.definition` (Java ArrayDeque circular array, deque blocks). Not re-searched. | content/topics/queues.json |
| 3 | In Python, `list.pop(0)` shifts every item; `collections.deque` avoids it. | s05a | Verified via python-list mailing-list threads (community evidence, not the official docs page; the docs page was not reachable). The site already states it. | https://www.python.org/pipermail/python-list/2010-January/715633.html |

## Dropped
- "Print spoolers use queues / ring buffers": the search did not confirm it (spoolers are usually job files on disk). The film uses the printer only as the site's metaphor and makes no real-world claim about it.

## Method note
WebSearch only (result summaries); WebFetch not used. A reviewer with open network access should open the URLs once.
