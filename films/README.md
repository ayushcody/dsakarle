# films/

Workspace for DSA Karle's narrated films (see `.claude/skills/dsakarle-films/SKILL.md`).
It is **not** part of the Next.js site: it is excluded from `tsconfig.json`, ESLint and the Vercel build.

```
films/_kit/                 shared film kit (code only; generated stage-geom.js + film-theme.css + fonts)
films/<topic>/<algo>/       algorithm shorts: data/trace.json, research.md, storyboard.json
films/_lessons/<slug>/      lesson films: data/lesson.json + data/<track>/trace.json, research.md, storyboard.json
films/STATUS.md             one row per film
```
Audio, renders, keyframes and builds are gitignored (`films/.gitignore`).
