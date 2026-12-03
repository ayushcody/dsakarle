# Research: strings (lesson film)

Data: `data/lesson.json`, `data/palindrome/trace.json` (main, 10 frames), `data/anagram/trace.json` (24 frames; only 22-23 shown). Main track `palindrome`, preset "Race car!", result true.

## Already made by the site
| Narration | Source |
|---|---|
| Hook: Racecar! / race car, filter-lower-reverse-compare builds strings | `hook.question`, `hook.paragraphs` |
| Aha: array of characters, two pointers, one pass, O(n) | `hook.aha` |
| Letter tiles, glued down, tray then glue once, "every array trick works on text" | `mentalModel.metaphor`, `mentalModel.click` |
| Picture: nine cells, R equals r, space and punctuation skipped | `shape.scene`, `shape.callouts` |
| Use-when / not-when: letters/order/symmetry, rearrangements; sliding window; trie | `recognise.useWhen`, `notWhen`, `quiz` |
| Traps: Java `s += ch` copies, O(n^2), StringBuilder; Python may look fast, join is safe; slicing copies | `template.notes[3..5]`, `conceptQuiz[0..1]` |
| Cost: moves a pointer each step, O(n); O(1) extra; copy version O(n) extra | `template.notes[0..1]`, `template.time/space` |
| Anagram track one-liner | anagram trace frames 22-23, `stage.tracks` |

## Claims the site does not make (checked on the web)
| # | Claim | Beat | Status | Sources |
|---|---|---|---|---|
| 1 | "In DNA, many restriction sites are palindromic: a sequence equals its own reverse complement; software can test it by comparing a sequence with its reverse complement." | s01c | Verified, hedged ("many"). Most sites are 4-8 bp; EcoRI GAATTC is the standard example; a Biopython example tests a palindrome by comparing with `reverse_complement`. | Wikipedia, Palindromic sequence: https://en.wikipedia.org/wiki/Palindromic_sequence · Wikipedia, Restriction site: https://en.wikipedia.org/wiki/Restriction_site · MIT HST.160, Restriction enzymes: https://web.mit.edu/hst.160/www/quiz/RestrictionEndonucleases.htm · O'Reilly, Mastering Python for Bioinformatics ch. 13: https://www.oreilly.com/library/view/mastering-python-for/9781098100872/ch13.html |
| 2 | "Counting letters is the first step of frequency analysis, a way of attacking simple substitution ciphers that goes back to the ninth century." | s01c | Verified, hedged. Frequency analysis counts ciphertext letters; earliest known description is 9th century (al-Kindi credited). Not named in the narration. | Wikipedia, Frequency analysis: https://en.wikipedia.org/wiki/Frequency_analysis · Wikibooks, Cryptography/Frequency analysis: https://en.wikibooks.org/wiki/Cryptography/Frequency_analysis |
| 3 | Java `s += ch` in a loop copies everything built so far, about O(n^2); use StringBuilder. | s05a | Verified; the site already says it, search agrees. Caveat from sources: newer javac compiles simple concatenation differently, but loops still benefit from StringBuilder. Narration says "about". | Cornell CS notes: https://courses.cis.cornell.edu/courses/JavaAndDS/files/stringBuilder.pdf · Baeldung, String concatenation: https://www.baeldung.com/java-string-concatenation-methods · DEV, Effective Java item on concatenation: https://dev.to/kylec32/effective-java-beware-the-performance-of-string-concatenation-5e7l |

## Dropped
- Any history of who invented the palindrome check or palindromes in language: not searched.
- Claim that regex/real signup forms really do this check: no source; the hook is framed as a hypothetical ("a signup form must decide").
- "Palindromes in DNA" were kept to restriction sites only (cited); other biology claims dropped.

## Method note
WebFetch was not used; verification used WebSearch result summaries only. A reviewer with open network access should open the URLs once before Gate 1 sign-off.
Length note: lesson film is estimated at 298 s, close to the 300 s ceiling; real TTS may run longer, so trim s07a or s05a if it overruns.
