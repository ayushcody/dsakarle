# Trapping Rain Water 3D film: state

**Status (2026-12-04):** built (9 scenes, 25 clips, 7:05). Keyframes reviewed in both themes. Waiting for the user's go-ahead to render.

## What it is
A story-led explainer for complete beginners. In a dry hill village, the water trapped between twelve stone towers is the drinking water.
Tara (voice: Gemini Leda), a curious kid, has to count it. The narrator (Charon) teaches four tools first:
1. write it down (array, index)
2. tallest so far (a running max, shown as her lantern)
3. the shorter wall wins (min)
4. two walkers (two pointers; her brother Arjun joins)

Then the film covers one gap at a time, the slow, smart and elegant ways, three mistakes, the recap, and a self-test (4 2 0 3 2 5 → 9).

## Look (the user asked for real motion-graphics quality, with an artist's freedom)
`scenes/cine.js` holds the cinematic layer:
- **Picture:** a graded sky dome (storm and sunrise moods), layered hills, image-based light, ACES tone mapping, depth of field that focuses on the look point, bloom (threshold 0.985: lanterns, lightning, sun), and a grade pass with vignette and grain. There is a slight handheld camera drift, and scene cuts dip briefly through dark.
- **World:** a village of houses and trees, clouds that drift and cast shadows, lightning bolts, rain with splash rings, and water with rippling clearcoat surfaces.
- **Colours:** terracotta stone towers, sand ground. The dark theme is a night storm.

## Files
- `storyboard.json`: the story script. The previous lecture-style script is kept in `build/storyboard.lecture.json`.
- `scenes/lib.js`: a copy of the pilot kit, with the theme and lighting changes and the character walker.
- `scenes/sky.js`: the tower skyline. `scenes/s01..s09.js` and `*.cues.json`.
- `code/examples.py` writes `examples.json`, and that is turned into `scenes/data.js`. Every number on screen comes from these.

## Voice notes
- "Tool one." and "Tool two." at the start of a clip made the TTS ad-lib "Okay, so…". The fix was to reword them.
- s04a once read the character profile aloud. Regenerating it fixed this.

## Render (after approval)
```bash
cd video && export HYPERFRAMES_BROWSER_PATH=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1255/*/chrome-headless-shell)
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-trw -- npx hyperframes render --fps 30 --quality delivery -o ../out/light.new.mp4
python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-trw -- npx hyperframes render --fps 30 --quality delivery --variables '{"theme":"dark"}' -o ../out/dark.new.mp4
python3 ~/.claude/skills/learn-video/scripts/qa_video.py .. ../out/light.new.mp4
```
