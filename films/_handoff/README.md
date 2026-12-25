# DSA Karle shorts: hand-off for a collaborator

You're helping make the **75 algorithm shorts** (60–120 s each) for DSA Karle. Your Claude does the building. You set up the
Mac, record the voice in Gemini, and approve the pilot with the owner.

## What's in the package (`dsakarle-shorts-kit.zip`)
| Folder | What it is |
|---|---|
| `dsakarle/` | The site's code, the 3D film kit (`films/_kit3d`), and the sources of all 23 lesson films (storyboards, scenes, code, traces). No rendered video or audio. |
| `dsakarle/films/_handoff/SHORTS_BRIEF.md` | **The brief for your Claude:** format, style, rules, pipeline and checklist |
| `dsakarle/films/_handoff/shorts-list.md` | The 75 shorts in order, with a status column |
| `dsakarle/films/_handoff/reference/` | One poster still per lesson film, as the style reference |
| `dsakarle/films/_review/voice-scripts/gemini-task/` | The locked voice cast and the Gemini prompt template |
| `dsakarle/tools/learn-video-skill/` | The voice, QA and render tools the kit calls |

Also get from the owner: **view access to the "DSA Karle Films" Drive folder**, so you can watch the 23 finished lesson films.
The shorts must look like them.

## The GitHub repository
- Repo: **https://github.com/ayushcody/dsakarle** (public). The film work is on branch **`feat/films-render`**.
- The 3D film kit and the lesson-film sources are **not on GitHub yet**: they're only in this zip. Use the zip as your working copy.
- **How to send work back:** fork the repo on GitHub, put your shorts into your fork on a branch made from `feat/films-render`,
  and open a pull request into `ayushcody/dsakarle:feat/films-render`. Include only the files in *What has to be created* below:
  sources and manifests, no video files. Send the finished MP4s separately (a Drive link), because video never goes in git.
  The owner reviews and merges. Don't push to the owner's branches.

## What has to be created
| What | How many | Where |
|---|---|---|
| Kit change 1: `publish.mjs` short mode (`kind: "short"`, `sync`, `predicts`, `chapters`) | once | `films/_kit3d/publish.mjs` |
| Kit change 2: a film-folder option and no absolute paths in `finish_film.sh` | once | `films/_kit3d/finish_film.sh` |
| Change notes for the owner | once | `films/_handoff/KIT_CHANGES.md` |
| The owner's style decisions from the pilot | once | `films/_handoff/DECISIONS.md` |
| **Short sources**: `storyboard.json`, `scenes/*.js` and cues, `code/`, `verified_facts.md`, `sources.md`, `chapters.json`, `STATE.md` | 75 (pilot `linked-lists/reverse` first) | `films/_shorts/<lesson>__<algo>/` |
| Gemini voice prompt per short | 75 | `films/_review/voice-scripts/FOR-GEMINI/<lesson>__<algo>-prompt.md` |
| Voice clips, about 8 per short (Gemini) | about 600 | `films/_review/voice-scripts/inbox-gemini/<lesson>__<algo>/`; not committed |
| Final film, 1080p, light only, QA-passed | 75 | `films/_shorts/<id>/out/light.mp4`; sent as a Drive link, not committed |
| Site media: 1080p and 720p, poster, captions | 75 | `public/films-media/<lesson>__<algo>/`; not committed (git-ignored) |
| Site manifest, passing `npm run validate` | 75 | `content/films/<lesson>__<algo>.json` |
| Status row per short | 75 | `films/_handoff/shorts-list.md` |

## What you need
- A Mac (Apple silicon) with at least 16 GB of memory, about 40 GB free disk, and the power adapter. Renders use every core and the fans get loud.
- Node 20+, Python 3.11+, ffmpeg (`brew install node python ffmpeg`), and Claude Code.
- Python packages: `pip3 install numpy scipy pillow opencv-python torch`.
- For the voice, one of:
  - **(A) the Gemini app** (gemini.google.com, Task mode). No keys. You paste one prompt per short and download the clips. This is how the 23 films were voiced.
  - **(B) your own Gemini API keys**, in `~/.config/gemini/keys.env` as one line: `GEMINI_API_KEYS=key1,key2`. Then run `chmod 600` on it. Never paste keys into chat.

## Setup (about 20 minutes)
1. Unzip the package, then `cd dsakarle && npm install`.
2. `mkdir -p ~/.claude/skills && cp -R tools/learn-video-skill ~/.claude/skills/learn-video`.
3. `npx playwright install chromium`, then `npx hyperframes@0.10.22 --version`.
4. Check the site works: `npm run validate`, then `npm run dev`, then open `http://localhost:3000/films`.
   (The lesson films won't play, because the video files aren't in the package. That's expected.)
5. The first voice check downloads two small speech models: a transcriber and a speaker check.

## Start your Claude
Open Claude Code in the `dsakarle` folder and paste this:

> Read `films/_handoff/SHORTS_BRIEF.md` completely, then the files it lists. Make the two kit changes in section 6, then make the pilot short
> `linked-lists/reverse` up to review boards with the stand-in voice. Show me the storyboard table first.

## The loop for each short
1. Claude writes the storyboard. You share the table with the owner.
2. Claude builds it with a silent stand-in voice, renders a draft and reviews it with boards.
3. Claude writes the Gemini prompt. You make the clips (A or B) and save them in
   `films/_review/voice-scripts/inbox-gemini/<lesson>__<algo>/`.
4. Claude checks every clip (words, edges, loudness, voice), asks for any retakes, renders the final, runs QA, and publishes it locally.
5. When a short passes, send the owner the files listed in the brief, section 11.

Do the **pilot first** and get the owner's yes on it before the batch. Then work in batches of about 10, in the list's order.

## Time and cost
- **Machine time:** about 5 minutes of render plus 5 of checks per short, so roughly 12 hours for all 75. Run one render at a time.
- **Voice:** about 8 clips per short, so roughly 600 clips. Most need one take.
- **Claude time:** a lot. Each short is a full build-and-review cycle. Plan it as a batch of about 10 per sitting, and expect to use a large plan.

## Rules that matter
- Voice comes from Gemini only, with the cast in `CAST.md` (Charon, Leda, Puck, en-IN). Use one route per short: never mix app clips and API clips in one film.
- Light theme only. Every number on screen comes from the real tracer.
- Don't push to the owner's repository. Send the finished files back, and the owner commits them.
