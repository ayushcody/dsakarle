# Series plan: one cinematic film per lesson (23)

Format: `cinematic-lesson-film.md`. Order and prerequisites come from `content/curriculum.json`. Each film's hook, metaphor,
examples and Stage tracks come from `content/topics/<slug>.json`. Every value on screen comes from that lesson's `trace.json`
(`films/_lessons/<slug>/data/`) or a checked `code/examples.py`. The numbers quoted below are the site's own hook numbers;
check them against the topic file before using them.

Cast: Tara (teal) and Arjun (indigo), who live in the hill village from the Trapping Rain Water film. **Opener** lists the
"what you need first" tools. **Signature** is the shot people should remember.

Each world builds on the last, so the series feels like one journey through the valley:
Foundations happen in the village; Core Patterns at the market and the station; Trees & Graphs in the forest and between villages;
Optimization on the hill fort.

---

## Path 1: Foundations (the village)

### 1. arrays — "The Locker Corridor"
- **Story:** The village school gets 10,000 numbered lockers in one long corridor. Tara has to fetch locker 7,342 before the bell (the hook, retold).
- **Opener:** none (first film). Instead, a 20 s "what is memory": a street of identical plots, each with an address.
- **Idea:** Same-width lockers bolted side by side, so "walk 7 widths from the door" is a sum, not a search. The address formula appears as a glowing tape measure.
- **Run:** Stage track `access` (then insert and delete as the cost of shifting): Arjun inserts a locker in the middle, and everything after it has to slide down.
- **Signature:** the camera flies down the corridor at an impossible speed and stops dead on 7,342, the same time for locker 3.
- **Traps:** off-by-one (index 0 is the first locker); index past the end; thinking insert is free.
- **Self-test:** the address of a given index from the trace's preset.

### 2. vectors — "Moving House"
- **Story:** Tara's family keeps having cousins arrive. The flat has 4 rooms and the fifth cousin is at the door.
- **Opener:** arrays (the locker corridor: fixed size, side by side).
- **Idea:** Rent a flat twice as big and carry everything across in one trip. A moving truck makes the copies visible, one box per copy.
- **Run:** track `push`: room-or-resize, with a copy counter. Then the amortised picture: total copies stacked as bricks never pass 2n.
- **Signature:** a time-lapse: the flats double, 4 → 8 → 16, and the copy-brick tower stays under the 2n line.
- **Traps:** growing by +1 instead of ×2 (the tower explodes); thinking every push is slow; capacity vs length.
- **Self-test:** "after 9 pushes from capacity 1, how many moves?" (from code).

### 3. strings — "The Letter Tiles"
- **Story:** The village notice board must check whether "Racecar!" and "race car" read the same backwards (the hook) for a word contest.
- **Opener:** arrays (tiles on a shelf with indexes); a 15 s two-ends glance (callback for later).
- **Idea:** Glued-down tiles: you can't change one, so you collect them on a tray and glue once. Two hands walk in from both ends, skipping junk.
- **Run:** track `palindrome`: skip-or-compare, with Tara's left hand teal and Arjun's right hand indigo.
- **Signature:** junk characters (spaces, "!") fade to ghost tiles as the hands pass over them, and the matching pairs link with light threads.
- **Traps:** building cleaned copies (wasted memory, shown as a pile); comparing case-sensitively; `+=` in a loop (a whole new row each time).
- **Self-test:** is the trace's second string a palindrome?

### 4. linked-lists — "The Treasure Hunt Train"
- **Story:** The village fair's treasure hunt: each clue points to the next. Arjun wants to slip a new clue into the middle.
- **Opener:** arrays (and why inserting into lockers means shifting).
- **Idea:** Train carriages with couplings: you only hold the engine. Insert = uncouple, hook in, couple. Nothing slides.
- **Run:** tracks `traverse`, then `insert`: next-node predictions.
- **Signature:** the coupling re-hooks in slow motion while the rest of the train doesn't move an inch (contrast with the lockers shifting).
- **Traps:** losing the rest of the train (reassigning `next` before saving it); null at the end; jumping to the k-th carriage.
- **Self-test:** what does `head.next.next` hold in the preset?

### 5. stacks — "The Canteen Plates"
- **Story:** Tara washes plates at the school canteen, then edits the school play script and presses undo again and again (the hook).
- **Opener:** arrays (a stack is an array where you only touch the top).
- **Idea:** A pile of plates: only the top. Then the plates become brackets: openers stack, a closer must match the top.
- **Run:** tracks `push-pop`, then `parentheses`: what-pops predictions.
- **Signature:** a wrong bracket hits the pile and the whole stack shudders red; the right one clicks and lifts away.
- **Traps:** popping an empty stack; peek vs pop; leftover openers at the end mean invalid.
- **Self-test:** is the trace's bracket string valid?

### 6. queues — "The Ticket Counter & the Sushi Belt"
- **Story:** The village printer has 20 jobs (the hook). Arjun runs the ticket counter at the fair.
- **Opener:** arrays (why shifting everyone forward is slow); stacks (the opposite order).
- **Idea:** Nobody walks forward; the counter's "now serving" moves. Then a 6-spot sushi belt that loops: the circular queue.
- **Run:** track `circular`: where-back-goes, who-leaves, refused-or-ok.
- **Signature:** the camera rides the belt as the back wraps from spot 5 to spot 0.
- **Traps:** full vs empty both look like front == back; forgetting the modulo; using a list with pop(0).
- **Self-test:** front and back after the trace's next two operations.

### 7. hash-maps — "The Library Rule"
- **Story:** The new village library has 1,000,000 books (the hook). The librarian hands any book over at once.
- **Opener:** arrays (instant jump by number); the hash as a "little arithmetic" machine.
- **Idea:** A machine turns a title into a shelf number. Two titles on one shelf just sit side by side (a collision).
- **Run:** tracks `put-get`, then `two-sum`: which-bucket and collision predictions.
- **Signature:** a title drops into the hash machine, gears spin, a number pops out, and a beam of light lands on exactly one shelf among thousands.
- **Traps:** assuming order; mutable keys; checking for the complement after inserting yourself (Two Sum).
- **Self-test:** the bucket for a key from the preset.

## Path 2: Core Patterns (the market and the station)

### 8. two-pointers — "The Gift Card"
- **Story:** At the market Tara has an $18 gift card (the site's hook) and a sorted price list 1, 2, 4, 6, 8, 10, 15. Tara and Arjun stand at the two ends of the stall shelf.
- **Opener:** arrays and indexes; "sorted" as a slope of prices.
- **Idea:** Too cheap → the cheap end steps in; too dear → the dear end steps in. Each step rules out a whole row of pairs.
- **Run:** track `converging`: which-pointer-moves. A ghost grid of every pair crosses out a row or column with each step.
- **Signature:** the pair grid, 21 cells, collapses row by row as they walk.
- **Traps:** an unsorted list; moving both; using the same item twice.
- **Bonus link:** the Trapping Rain Water film becomes this lesson's "deep dive" (ask the user where to place it on the site).

### 9. sliding-window — "The Train Window"
- **Story:** On the train to the city, Tara counts the busiest 3-hour stretch of a delivery app's orders (the hook).
- **Opener:** arrays; two pointers (both move the same way).
- **Idea:** Out of the train window, one new tree enters at the front and one leaves at the back. Add the new, subtract the old.
- **Run:** tracks `fixed`, then `variable`: expand-or-shrink, new-best.
- **Signature:** the window frame is the actual train window, sliding over the number landscape.
- **Traps:** re-summing every window; off-by-one on the window edge; shrinking a fixed window.
- **Note:** this replaces the older flat Sliding Window pilot (`films/_lessons/sliding-window/3d`).

### 10. fast-and-slow-pointers — "The Hare and the Tortoise Track"
- **Story:** A race at the station square on a track hidden by fog (the hook). Is it a loop?
- **Opener:** linked lists (couplings); two pointers.
- **Idea:** On a loop the fast one laps the slow one; on a straight road it just reaches the end.
- **Run:** tracks `cycle`, then `middle`: where-fast-lands, meet-or-null.
- **Signature:** the fog lifts after they meet, revealing the loop.
- **Traps:** checking `fast.next` before `fast`; starting them at different nodes by accident; why they always meet (the gap shrinks by 1).

### 11. prefix-sum — "The Odometer"
- **Story:** Tara's step counter answers "steps from day 3 to day 20" again and again (the hook).
- **Opener:** arrays; running total (callback: TRW's lantern only goes up).
- **Idea:** Read the odometer at the end, at the start, and subtract.
- **Run:** tracks `range-sum`, then `subarray-sum-k`: next-prefix, which-cells.
- **Signature:** the road unrolls with an odometer above it; two readings drop and their difference glows.
- **Traps:** the off-by-one (prefix[r+1] − prefix[l]); forgetting prefix[0] = 0; overflow note.

### 12. binary-search — "Guess My Number"
- **Story:** Arjun thinks of a number from 1 to 100 (the hook); Tara guesses at the station's departure board.
- **Opener:** arrays; sorted order.
- **Idea:** The dictionary opened in the middle: each peek removes half.
- **Run:** tracks `find`, then `boundary`: which-half.
- **Signature:** 100 cards fold in half in mid-air, then again and again: 7 folds.
- **Traps:** an infinite loop when `lo = mid`; `mid` overflow note; an unsorted input.

### 13. searching — "Phone vs Drawer"
- **Story:** Finding Priya's number in a phone vs a drawer of slips (the hook); then a rotated shelf.
- **Opener:** binary search (callback); hash maps (the catalogue).
- **Idea:** How data is stored decides how you search: a pile (scan), a sorted shelf (halve), a catalogue (jump).
- **Run:** tracks `search`, then `min`: which-half-sorted, go-where.
- **Signature:** a sorted ring of books is cut and rotated, and the "sorted half" lights up each step.
- **Traps:** assuming both halves are sorted; duplicates; picking the wrong comparison.

### 14. sorting — "Cards in Hand, Papers on the Desk"
- **Story:** Tara sorts 10 cards by hand, then the school drops a million exam scores on her desk (the hook).
- **Opener:** arrays (swaps); recursion in one picture (split in half) since it's a prerequisite.
- **Idea:** Insertion (the hand) is fine for small or nearly sorted input; merge two sorted piles by only comparing the tops.
- **Run:** tracks `bubble`, `selection`, then the merge track: swap-or-not, sorted-yet.
- **Signature:** a million papers as a waterfall: n² rains forever, n log n lands in neat steps.
- **Traps:** thinking every sort is n log n; stability; sorting when you only need the minimum.

## Path 3: Recursion, Trees & Graphs (the forest and the valley)

### 15. recursion — "The Russian Dolls"
- **Story:** A closed set of nesting dolls at the fair: how many are inside (the hook)?
- **Opener:** stacks (the call stack is a stack of sticky notes).
- **Idea:** Each doll asks the same question of the next; the smallest says "1", and the answers flow back up.
- **Run:** tracks `factorial`, then `subsets` (backtracking as a maze with a string).
- **Signature:** the camera dives into doll after doll, then pulls back out as the answers stack up.
- **Traps:** no base case (dolls forever, then a stack overflow); not shrinking the problem; forgetting to undo a choice.

### 16. trees — "The Family Tree in the Forest"
- **Story:** The village org chart (the hook) is drawn as a tree in the forest; print everyone level by level.
- **Opener:** recursion; queues (level by level).
- **Idea:** You hold only the root; every node knows two children.
- **Run:** tracks `dfs`, then `level`: next-visit.
- **Signature:** lanterns light the tree level by level, ring by ring.
- **Traps:** null children; mixing pre, in and post order; recursion depth.

### 17. bst — "Higher or Lower Doors"
- **Story:** A phone book that keeps changing (the hook), kept as a corridor of doors in the forest.
- **Opener:** trees; binary search.
- **Idea:** Each node asks "smaller or bigger?" and a whole side closes.
- **Run:** tracks `search`, `insert`, then `delete`: left-or-right.
- **Signature:** whole branches fade out as each door closes.
- **Traps:** only checking the parent when validating; delete with two children (the successor); a skewed tree.

### 18. heaps — "The Emergency Room"
- **Story:** A clinic with 40 waiting patients (the hook); the most urgent goes next.
- **Opener:** trees; arrays (the heap lives in an array).
- **Idea:** Every boss beats their reports; a new hire swaps upward; when the top leaves, the last hire takes the seat and sinks down.
- **Run:** tracks `push`, then `pop`: swap-or-stop. Show the tree and the array together.
- **Signature:** the tree and the array are the same thing: a morph between them.
- **Traps:** thinking a heap is sorted; min vs max; using sort for every arrival.

### 19. tries — "The Signpost Trail"
- **Story:** The keyboard suggests "cardigan" after "car" (the hook); a hiking trail where each fork is a letter.
- **Opener:** trees; strings.
- **Idea:** Shared prefixes share a road; a ring on a post marks the end of a word.
- **Run:** tracks `insert`, then `autocomplete`: reuse-or-create.
- **Signature:** typing "c-a-r" lights the trail, and every word beyond it blooms at once.
- **Traps:** forgetting the end-of-word mark ("car" vs "cart"); memory use; when a hash set is enough.

### 20. graphs — "The Course Map"
- **Story:** Six courses with "take this first" rules (the hook), drawn as one-way roads between villages.
- **Opener:** hash maps (one list per node); queues.
- **Idea:** Things plus links; adjacency lists; a cycle means no valid order.
- **Run:** tracks `lists`, then `order`: neighbours, both-ways.
- **Signature:** roads draw themselves between villages, then a cycle glows red: the impossible pair.
- **Traps:** treating one-way as two-way; a missing node with no edges; cycles.

### 21. bfs-dfs — "The Rumour and the Maze"
- **Story:** A rumour spreads hour by hour (the hook); then Arjun explores a maze with a ball of string.
- **Opener:** graphs; queues (BFS); stacks (DFS).
- **Idea:** BFS is a ripple, ring by ring; DFS goes one corridor deep, then winds the string back.
- **Run:** tracks `bfs-grid`, then `dfs-graph`: next-from-queue, distance-here.
- **Signature:** a ripple across a flooded rice field, ring by ring, beside the string unspooling through hedges.
- **Traps:** marking visited too late; BFS for shortest paths only when edges are unweighted; recursion depth in DFS.

## Path 4: Optimization (the hill fort)

### 22. greedy — "One Meeting Room"
- **Story:** The fort has one hall and many requests for the day (the hook: 8–12, 9–10, 10–11, 11–12).
- **Opener:** sorting.
- **Idea:** Always take the one that frees you soonest; never reopen it.
- **Run:** tracks `intervals`, then `jump`: keep-or-drop.
- **Signature:** the day as a sunlit timeline: kept meetings drop in like stones, and the day stays open after each one.
- **Traps:** earliest start first (the hook's trap); greedy without proof (a coin-change counter-example); ties.

### 23. dynamic-programming — "The Fort Stairs"
- **Story:** 10 stairs up to the fort, 1 or 2 at a time: how many ways (the hook: 89)?
- **Opener:** recursion (the doll tree explodes with repeats).
- **Idea:** A spreadsheet filled once from the corner; every cell reads its neighbours.
- **Run:** tracks `stairs`, then `paths`: next-value.
- **Signature:** the exploding recursion tree collapses into one row of glowing stair numbers.
- **Traps:** the wrong base cases; the wrong fill order; recomputing without memo.
- **Finale:** the series ends with Tara at the top of the fort at dusk, looking back over the valley where every earlier film happened.

---

## Production order
Batches follow the paths: Foundations (7) → Core Patterns (7) → Trees & Graphs (7) → Optimization (2). Run at most 5 films in parallel, one agent each.
Before the first batch: the kit extraction and voice lock (`PROMPT.md`, Prompt 0).
