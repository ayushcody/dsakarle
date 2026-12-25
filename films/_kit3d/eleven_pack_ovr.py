"""Hand edits for eleven_pack.py, per film and clip (see its docstring).

OVR[slug][clip] = {"tags": [(anchor, tag)], "edits": [(old, new)], "delivery": str, "say": str}
  tags      replaces the automatic tag ("^" = start of the clip, otherwise before the first occurrence of anchor)
  edits     spacing, punctuation and capital letters only: check_eleven_pack.py fails any change to the words
  delivery  the note for beats whose storyboard has no "delivery" (52 of them), or a clearer one
  say       an extra pronunciation note
"""


def n(delivery, tags=()):
    """A Narrator clip: no tag unless given."""
    return {"delivery": delivery, "tags": list(tags)}


def t(tag, delivery=None):
    """A Tara or Arjun clip with one tag at the start."""
    o = {"tags": [("^", tag)]}
    if delivery:
        o["delivery"] = delivery
    return o


SOFT_PAUSE = {"tags": [("Pause here", "softly")]}  # "drop almost to a hush on 'Pause here'"

OVR = {
    "arrays": {
        "s01a": n("Warm storyteller opening, unhurried; a small smile on 'newest wonder'; read the locker number slowly and "
                  "clearly, then a light lift on 'before the bell'."),
        "s01b": t("worried", "Tara, wide-eyed and a little daunted; rising on 'to count?', then a playful groan on 'I'll never make it!'."),
        "s01c": n("Friendly, like posing a riddle; stress 'at once'; slow down on 'without counting past the first seven thousand "
                  "three hundred and forty-one'; a short pause before 'Hold that question'."),
        "s02a": n("Calm and visual, like describing a picture; even rhythm on the three addresses; a small lift of wonder on "
                  "'here is the magic'; stress 'straight to that plot' and 'needs the address'."),
        "s03a": n("Clear and unhurried; stress 'exactly the same width' and 'no gaps'; an easy, satisfied close on 'and she is there'."),
        "s09a": {"edits": [("IndexError", "Index Error")]},
    },
    "vectors": {
        "s01a": n("Warm storyteller opening, unhurried; count 'four rooms, and four people' evenly; a small pause before "
                  "'Then, one morning'; a light smile on 'she's come to stay'."),
        "s01b": t("curious", "Tara, puzzled and a little amused; even through the first half, a real question lift on 'Where does she sleep?'."),
        "s01c": n("Clear and friendly; brisk on 'a million times'; slow down on 'bought in one piece'; a real question on "
                  "'So where does the new item go?'; land 'dynamic arrays' like a title."),
        "s02a": n("Friendly recap pace; a small smile on 'remember the locker corridor'; stress 'fixed number' and 'next "
                  "classroom'; land the last line slowly, stressing 'fixed size' and 'side by side'."),
        "s03a": n("Easy storytelling; stress 'twice as big'; a light, even rhythm on 'one box per person'; a relaxed close on "
                  "'the old keys go back to the landlord'."),
        "s03b": t("playfully", "Arjun, a playful mock-tired grumble; stress 'a lot of carrying' and 'one cousin'."),
        "s03c": n("Warm and reassuring on 'It was'; stress 'three empty rooms'; quick and light on 'No truck, no boxes'; slow "
                  "and clear on the last sentence."),
        "s04a": n("Clear teacher voice, labelling a picture; a light beat between the four values; stress 'size' and "
                  "'capacity'; slow down for the last two names, 'vector' and 'list'."),
        "s05b": SOFT_PAUSE,
    },
    "strings": {
        "s01a": n("Warm storyteller opening; a bright lift on 'A word contest!'; read 'Racecar' and 'race car' slowly, like "
                  "titles; end on a real question."),
        "s01b": t("curious", "Tara, a little weary at the thought, but curious; stress 'every entry'; rising on 'yes or no'."),
        "s01c": n("Calm and encouraging, a promise; stress 'without copying a single letter'; land 'the string' like a title."),
        "s02a": n("Friendly recap pace; a small smile on 'Remember the locker corridor?'; even rhythm; read 'tile zero' and "
                  "'tile eight' clearly.", ),
        "s02b": n("Light and clear; stress 'you don't have to start at the front'; a small smile on 'and her brother Arjun at the other'."),
        "s02c": t("playfully", "Arjun, a friendly challenge; quick and bright on 'Race you to the middle!'."),
        "s03a": n("Clear, like sharing a rule; slow and firm on 'the letter tiles are glued down'; stress 'read' and 'change'; "
                  "relaxed on the last sentence."),
        "s03b": t("playfully", "Arjun, checking the rule, a bit playful; stress 'read' and 'move'; rising on the question."),
        "s03c": n("Warm agreement on 'Exactly'; slow down and stress the key line, 'A string is an array of characters'; "
                  "gentle on 'can't edit it in place'."),
        "s04a": n("Clear teacher voice, pointing at the picture; stress 'nine cells' and 'a cell of its own'; calm and even on "
                  "'left' and 'right'; firm on the last two short sentences."),
        "s05a": n("Steady demo pace, one step per sentence; fade a little on 'fades to a ghost'; a small delight on 'They match!'.",
                  ) | {"edits": [("a small r.", "a small R.")]},
        "s05b": n("Steady rhythm through the matches; slow down from 'Now Tara's hand'; real pauses after 'Pause here' and "
                  "before 'Skip, or compare?'.") | {"edits": [("hold a and a.", "hold A and A."), ("hold c and c.", "hold C and C."),
                                                              ("is on e,", "is on E,")]},
        "s05c": {"edits": [("on the e.", "on the E.")]},
        "s07a": {"edits": [("three a's", "three A's"), ("n, g, r and m", "N, G, R and M")]},
        "s08a": {"edits": [("a small r is", "a small R is")]},
        "s08b": {"edits": [("StringBuilder", "String Builder")]},
        "s10d": {"edits": [("R and r match, a and a match, and c and c match", "R and R match, A and A match, and C and C match"),
                           ("and e meets a.", "and E meets A.")]},
    },
    "linked-lists": {
        "s01a": n("Warm, festive storyteller; read the three clues lightly, like reading notes aloud; slow down on 'Nobody "
                  "holds the whole route'; stress 'just one thing'."),
        "s01b": t("playfully", "Arjun, proud and a bit urgent; stress 'brand new' and 'between'."),
        "s01c": n("Calm and clear; stress 'every later clue' against 'only two notes'; a curious lift on 'Which two?'; "
                  "inviting on 'Let's find out'."),
        "s02a": n("Friendly recap pace; a light beat between the four values; stress 'no gap'; let 'nine thousand, nine "
                  "hundred and ninety-eight moves' land slowly."),
        "s03a": n("Gentle and visual, like describing a picture; stress 'a single coupling' and 'nothing at all'; easy on the last sentence."),
        "s03b": t("curious", "Tara, working it out aloud; stress 'first three'; a real question at the end."),
        "s03c": n("Warm agreement on 'Exactly'; stress 'no shortcut'; a lift on 'here's the good part'; slow and clear on the last sentence."),
        "s04a": n("Clear teacher voice, naming each part; a small pause before 'node', 'head' and 'null'; stress 'the only one "
                  "you hold on to'; serious on 'you lose the whole list'."),
        "s05a": n("Steady demo pace, one hop per sentence; a short beat before each new total."),
        "s10a": {"edits": [("Remove Nth Node", "Remove N-th Node")]},
    },
    "stacks": {
        "s01a": n("Warm storyteller, an everyday scene; a light rhythm through the three edits; a small pause before 'Then she "
                  "presses Control Z'; a hint of magic on 'comes back'."),
        "s01b": t("curious", "Tara, curious and impressed; stress 'exactly' and 'last'; a real question on 'How does it do that?'."),
        "s01c": n("Thoughtful and clear; stress 'slower'; a small turn on 'and undo feels instant'; land 'a stack' like a title."),
        "s03a": n("Easy and visual; a light rhythm on 'on top of the pile'; stress 'from the top too'."),
        "s03b": t("playfully", "Arjun, playful and a little cheeky; stress 'bottom' and 'favourite'."),
    },
    "queues": {
        "s01a": n("Warm storyteller; read the three kinds of job lightly; stress 'in the order they arrived'; a touch of "
                  "weariness on 'nineteen moves, just to forget one job'."),
        "s01b": t("playfully", "Tara, mock-shocked, then cheeky; stress 'every single time'; bright on 'lazier way'."),
        "s01c": n("Warm and confident on 'There is'; land 'queue' like a title; a small smile on 'without sliding anybody at all'."),
        "s02a": n("Friendly recap pace; a smile on each callback, the locker corridor and the canteen plates; stress "
                  "'opposite'; slow and even on 'first in, first out'."),
        "s03a": n("Easy, visual storytelling; stress 'nobody else gets up'."),
        "s03b": t("playfully", "Arjun, proud, like a stall keeper; call out 'Now serving seat two!' brightly; stress 'one number'."),
        "s03c": n("Clear and a little impressed; stress 'smarter' and 'loops'; slow and even on 'front' and 'back' in the last sentence."),
        "s04a": n("Clear teacher voice, labelling a picture; a small pause before 'enqueue' and 'dequeue'; a light 'look' "
                  "before the last two sentences, stress 'already wrapped'."),
    },
    "hash-maps": {
        "s01a": n("Warm storyteller opening; stress 'one million'; read 'The Monsoon Map' as a title; a little wonder on "
                  "'walks straight to one shelf'."),
        "s01b": t("surprised", "Tara, amazed and curious, quick; real surprise on 'You didn't even look around!'."),
        "s01c": n("Calm and inviting; stress 'at once' and 'without searching'; land 'hash map' like a title; warm on 'use it yourself'."),
        "s02a": n("Friendly recap pace; a smile on 'Remember the corridor of lockers?'; read the locker number clearly; stress "
                  "'jump straight there' and 'instant'."),
        "s02b": n("Clear and a little playful, like showing a gadget; stress 'the same number, every single time'; land 'hash "
                  "function' like a title."),
        "s09a": {"edits": [("the letters a to z.", "the letters A to Z.")]},
    },
    "two-pointers": {
        "s05b": SOFT_PAUSE,
    },
    "sliding-window": {
        "s05b": SOFT_PAUSE,
        "s06b": t("unimpressed"),
    },
    "prefix-sum": {
        "s04b": {"edits": [("from index l to index r,", "from index L to index R,"), ("so l two to r four", "so L two to R four")]},
        "s08a": {"edits": [("includes index r,", "includes index R,"), ("prefix of r plus one", "prefix of R plus one"),
                           ("prefix of r instead", "prefix of R instead")]},
    },
    "binary-search": {
        "s06c": t("impressed"),
    },
    "sorting": {
        "s01b": {"tags": [("^", "cheerfully"), ("I'll just", "puzzled")]},
        "s05b": SOFT_PAUSE,
        "s05d": t("amused"),
        "s07c": t("impressed"),
    },
    "recursion": {
        "s06c": {"edits": [("unchoose", "un-choose")]},
        "s09d": {"edits": [("to unchoose", "to un-choose"), ("Unchoose must", "Un-choose must")]},
    },
    "trees": {
        "s09c": {"edits": [("RecursionError", "Recursion Error")]},
    },
    "bst": {
        "s06d": t("impressed"),
    },
    "heaps": {
        "s04a": {"tags": [("And here's the surprise", "with wonder")]},
        "s09b": {"edits": [("heapq", "heap-Q"), ("PriorityQueue", "Priority Queue")]},
        "s10a": {"edits": [("Kth Largest Element in an Array", "K-th Largest Element in an Array"),
                           ("Kth Largest Element in a Stream", "K-th Largest Element in a Stream")]},
    },
    "tries": {
        "s06c": t("curious"),
    },
    "graphs": {
        "s06a": {"edits": [("indegree", "in-degree")]},
        "s09a": {"edits": [("a pair, a comma b,", "a pair, A comma B,"), ("take b first", "take B first"),
                           ("from b to a.", "from B to A.")]},
    },
}
