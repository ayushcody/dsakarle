# Sources (Sorting film)
- Site content: `content/topics/sorting.json` (hook, shape, mentalModel, recognise, template.notes, examples), `content/curriculum.json`
  (prereqs: arrays, recursion), `films/_lessons/sorting/data/*/trace.json`, `films/_lessons/sorting/research.md`.
- Wikipedia, "Insertion sort": https://en.wikipedia.org/wiki/Insertion_sort (O(n²) average and worst, O(n) best, stable, in-place, adaptive). Fetched 2026-12-08.
- Wikipedia, "Quicksort": https://en.wikipedia.org/wiki/Quicksort (Lomuto last-element pivot degrades to O(n²) on sorted input; random / median-of-three pivot; most implementations not stable). Fetched 2026-12-08.
- Wikipedia, "Comparison sort": https://en.wikipedia.org/wiki/Comparison_sort (log2(n!) lower bound). Fetched 2026-12-08.
- Python docs, "Sorting Techniques": https://docs.python.org/3/howto/sorting.html ("Sorts are guaranteed to be stable"; multi-pass sorts). Fetched 2026-12-08.
- Average inversions n(n−1)/4 and insertion-sort swaps = inversions: University of Washington CSE 312 slides https://courses.cs.washington.edu/courses/cse312/13au/slides/08sort.pdf
  and the Chalmers DSA book https://chalmersgu-data-structure-courses.github.io/dsabook/html/2.7-the-cost-of-exchange-sorting.html (course notes; standard result).
- Voice: recorded by the user (Gemini TTS in Google AI Studio: Charon narrator, Leda for Tara, Puck for Arjun), imported with `import_voice.py`.
  The review cut used silent stand-in timing (`films/_kit3d/placeholder_voice.py`). No music or third-party sound.
