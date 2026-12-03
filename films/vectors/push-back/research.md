# Research: vectors/push-back (short)

Data: `data/trace.json`. Every number comes from the trace; `numbers_ok` entries point at `lesson:template`.
All claims (grow when full, doubling, copies under 2n, O(1) amortised; pop is O(1), shrink at a quarter) are stated by the site in `content/topics/vectors.json` (`template.notes`, anchors). No outside claims, so nothing to verify or drop.
Background check (doubling gives amortised O(1)): Wikipedia, "Dynamic array" (growth factors, amortised cost): https://en.wikipedia.org/wiki/Dynamic_array · CMU 15-451 lecture 7 notes (doubling, amortised O(1)): https://www.cs.cmu.edu/~15451-s25/notes/lecture07.pdf
