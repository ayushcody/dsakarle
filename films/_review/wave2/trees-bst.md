# Wave 2: trees-bst

All 8 films: checker PASS, build OK (no text-size failures).

| Film | Checker / est. | Build | Page content added | Narration fixes |
|---|---|---|---|---|
| _lessons/trees | PASS, 4:52 | OK | every page beat (s01a-c, s02a, s02b callout cues n0/n2/n3, s04a, s05a, s06a, s07a + cost cue, s08a): hero hook + 3 lines; waiting line; folders/DOM; bracket; walks; reach-for / not-this groups; traps; cost; recap + self-test hand line | 0 needed |
| _lessons/bst | PASS, 4:56 | OK | every page beat (s01a-c, s02a, s02b callout cues n0/n1/n2, s04a, s05a, s05b, s06a + cost cue, s07a) | 0 needed |
| trees/dfs-order, level-order, max-depth | PASS 1:55 / 1:50 / 1:49 | OK | none (shorts) | 0 (already clean) |
| bst/search | PASS 1:47 | OK | none | 1 beat: "curr = root", "curr.val" -> "curr starts at the root", "the value at curr"; rule_spoken added |
| bst/insert | PASS 1:59 | OK | none | 1 beat: also curr.left/right, "parent = curr"; trimmed one sentence to stay under 120 s |
| bst/delete | PASS 1:58 | OK | none | 1 beat: "(or is null)" etc. removed, "parent starts as null"; rule_spoken added |

Stills worth showing: scratchpad st_trees/light-3_6.png style hook (hero), t2/light-92.png (trees picture with callout), b2/light-208.png (bst recognise groups). Stills dir: /tmp/claude-0/-home-user/fb6bdca6-7eda-5d44-93d8-893c1deae47e/scratchpad/{t2,b2}.

Problems: in the trees shape-scene still the "root" pointer tag renders under node 9 instead of under 3 (kit/scene issue, not storyboard). Traps are text-only: neither lesson's traces contain the failing state (chain / depth 4 vs 2).
