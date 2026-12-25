# Publishing the films (Oracle server + Vercel)

The site deploys from `main` on Vercel. Film media (`public/films-media`, about 13.4 GB) is git-ignored and too big for
Vercel, so the Oracle server (`pawsos-oracle`) serves it at `https://dsakarle-media.ayushchougula.in`.
PawsOS runs on the same server; the scripts here only add to `/srv/dsakarle-media` and one Caddy file.

## 1. One-time setup, in the Cloudflare dashboard (owner only)
DNS for `ayushchougula.in` → **Add record**: type **A**, name **dsakarle-media**, address **130.210.20.132**,
proxy status **DNS only** (grey cloud, like `goa`). Caddy then gets the HTTPS certificate itself.
Don't use a name under `dsakarle` (like `media.dsakarle`): the live site has no DNS record of its own and relies on the
`*` wildcard, which stops covering `dsakarle` as soon as a name exists below it.

## 2. Publish (first time, and any time media changes)
```bash
films/_kit3d/publish_films.sh
```
It checks the DNS record, uploads new or changed files (checksummed), installs `oracle-media.caddy` (backing up the
live settings, and restoring them if PawsOS stops answering), checks every file from the public address, points
`content/films` at it with `?v=<content hash>`, then runs the site checks and a build. It never commits or pushes.

- One film only: `python3 films/_kit3d/oracle_media.py --only <lesson>__<algo>`
- Back to local links: `node films/_kit3d/media_base.mjs /films-media`
- If PawsOS's own setup rewrites `/etc/caddy/Caddyfile`, run `publish_films.sh` again: it re-adds the import line.
- The server keeps the only online copy, so keep `public/films-media` (or a backup of it) too.

## 3. Go live
Commit the `content/films` change, open a pull request from `feat/films-render` into `main`, check Vercel's preview
(play a film with captions on, in light and dark, on a phone too), then merge. Vercel deploys `main`.

## Alternative: Cloudflare R2
`r2_upload.py` and `r2-cors.json` do the same job with an R2 bucket (setup steps in `r2_upload.py`). Not used now.
