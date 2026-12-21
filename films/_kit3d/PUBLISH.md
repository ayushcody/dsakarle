# Publishing the films (Cloudflare R2 + Vercel)

The site deploys from `main` on Vercel. Film media (`public/films-media`, about 8 GB) is git-ignored and too big for
Vercel, so it is served from an R2 bucket at `https://media.dsakarle.ayushchougula.in`.

## 1. One-time setup, in the Cloudflare dashboard (owner only)
1. **R2 → Create bucket:** `dsakarle-films`, location automatic.
2. **Bucket → Settings → Custom domains → Connect domain:** `media.dsakarle.ayushchougula.in`
   (the zone is already on Cloudflare, so the DNS record is added for you). Leave the `r2.dev` address disabled.
3. **Bucket → Settings → CORS policy → Edit:** paste `films/_kit3d/r2-cors.json`. The player loads video and
   captions with `crossOrigin="anonymous"`, so captions fail without it.
4. **R2 → Manage API tokens → Create API token:** permission *Object Read & Write*, applied to `dsakarle-films` only.
5. Put the token in `~/.config/r2/dsakarle.env` and lock it (never paste it into chat, a commit or a command line):

   ```
   R2_ACCOUNT_ID=<account id from the R2 overview page>
   R2_ACCESS_KEY_ID=<Access Key ID>
   R2_SECRET_ACCESS_KEY=<Secret Access Key>
   R2_BUCKET=dsakarle-films
   R2_PUBLIC_BASE=https://media.dsakarle.ayushchougula.in
   ```

   then `chmod 600 ~/.config/r2/dsakarle.env`.

## 2. Upload and check (any time media changes)
```bash
python3 films/_kit3d/r2_upload.py --dry-run     # what would go up
python3 films/_kit3d/r2_upload.py               # uploads new or changed files only; checksums every upload
python3 films/_kit3d/r2_upload.py --verify      # every file: 200, right size and type, CORS header
```

## 3. Point the site at R2
```bash
node films/_kit3d/media_base.mjs https://media.dsakarle.ayushchougula.in
npm run check && npm run build
```
Each link gets `?v=<content hash>`, so files can be cached for a year and a re-rendered film still shows at once.
`node films/_kit3d/media_base.mjs /films-media` switches back to the local copies.

## 4. Go live
Commit the `content/films` change, open a pull request from `feat/films-render` into `main`, check Vercel's preview
(play a film with captions on, in light and dark, on a phone too), then merge. Vercel deploys `main`.

## Later: each voiced short
`finish_film.sh` → `publish.mjs … --short <lesson>/<algo>` (writes local links) → `r2_upload.py --only <lesson>__<algo>`
→ `media_base.mjs https://media.dsakarle.ayushchougula.in` (re-links it with its hash) → `npm run validate` → commit.
The shorts add about 3–4 GB, which takes the bucket past R2's free 10 GB.
