#!/usr/bin/env python3
"""motion_check.py: find "warping lines" in a rendered film (fast sweeps and strobing of thin lines, flicker, streaks, stripes).

    python3 films/_kit3d/motion_check.py <video.mp4> [--from S] [--to S] [--stills DIR] [--json OUT] [--csv OUT]

Run it on every light draft and fix every FIX before review. It decodes the film at 640x360, measures the motion between
every pair of frames with dense optical flow (sizes below are 1080p pixels) and flags:

  LINES    (a) thin high-contrast lines moving too fast for 30 fps without motion blur. Any of, for 4+ frames:
           sweep   lines over 6%+ of the frame move faster than 32 px/frame, or the whole picture moves 40+ px/frame
                   (a whip pan, a rush dolly, a fast slide);
           strobe  lines over 6%+ of the frame change in a way no motion explains, or (for 12+ frames) the speed of
                   the picture's edges jumps about from frame to frame (flat areas hold only grain, which changes 24 times a
                   second and is skipped): lines move more than their own spacing per frame, so the eye
                   sees them crawl the wrong way (the Arrays warp: lockers sliding left, floor lines sliding down).
  FLICKER  (b) a patch of 6+ joined 24x24 px blocks flips between two brightnesses (there and back) 4+ times in half a
           second while the camera and everything there hold still (z-fighting: a floor and a shadow catcher in the
           same plane; shadow acne). Counters and changing text step through new values, so they don't count, and
           a patch that is mostly glyph strokes (25%+ of it 40+ levels off its blur) is a counter rolling fast: skipped.
  STREAK   (c) speed lines: during a LINES moment (the picture rushes), 12+ thin bright lines that stay put and converge
           on one point, at least 8 more than the same shot shows when it is calm, in 4+ frames.
  STRIPES  (d) 1 px stripes over the whole picture: twice a second, at full size, the flat parts of the frame are cut into
           240x180 tiles; a tile is striped when its fine detail (frame minus a 5x5 blur, 1.5+ levels, text and edges
           left out) alternates from one pixel row or column to the next (correlation -0.25 or less; grain and
           texture give about 0 or more).
           20%+ of the tiles in 2+ samples is a moment. This is a broken grain or dither shader (the kit's film grain
           lost its float precision past ~25 s and drew stripes that flipped every frame) or shadow acne.

Cuts and the build's dips through dark are skipped. Prints one row per moment (time, kind, measure, scene from the
film's chapters.json) and RESULT PASS or RESULT FIX; exit code 0 on PASS, 1 on FIX. Calibrated on the Arrays drafts:
draft-light.mp4 (warp with speed lines, a z-fighting floor), draft-light-v2.mp4 (the warp without speed lines) and the
fixed render, then run on every film's draft to keep false alarms out.
"""
import argparse, json, os, subprocess, sys
import numpy as np
import cv2

cv2.setNumThreads(2)
AW, AH, SC, FPS = 640, 360, 3.0, 30.0  # analysis size; SC = 1080p px per analysis px
T = dict(
    edge=12.0,           # an edge: a luminance step of 12+ levels (Sobel, after a 0.8 px blur)
    sweep_px=32.0,       # a line moving faster than this (px/frame) is fast ...
    sweep_area=0.06,     # ... and fast lines over this much of the frame is a sweep
    sweep_med=40.0,      # or the whole picture (median) moving this fast
    strobe_res=20.0,     # an edge pixel the flow can't explain by 20+ levels ...
    strobe_area=0.06,    # ... over this much of the frame is a strobe ...
    strobe_med=4.0,      # ... while the picture moves at least this fast (px/frame): slower, no line can jump its spacing
                         # (a slow push over fine page text fooled the flow into false matches)
    min_run=4,           # frames in a row (gaps of up to 9 frames join one moment)
    jitter=0.6,          # strobe by motion: mean |2nd difference| of the picture's speed / (its mean + 3) over 9 frames,
                         # the speed taken over edge pixels only: flat areas carry nothing but the grain, which changes 24
                         # times a second, so every 5th frame their flow read 0 and the whole-frame median dipped (DP 4:42.7)
    jitter_med=6.0,      # ... while the picture moves at least this fast (px/frame)
    jitter_run=12,       # ... for this many frames
    flick_amp=4.0,       # block brightness swing (levels) both ways
    flick_count=4,       # swings within the window ...
    flick_win=15,        # ... of this many frames
    flick_still=2.0,     # px/frame: the block and the camera hold still
    flick_region=6,      # joined blocks
    flick_text=0.25,     # ... unless this much of the patch is glyph strokes (a counter rolling fast)
    streak_lines=12,     # converging, unmoving thin bright lines ...
    streak_rise=8,       # ... this many more than in the calm frames of the same shot
    streak_frames=4,
    stripe_every=15,     # (d) sample every 15th frame at full size
    stripe_sd=1.5,       # a tile's fine detail must be at least this strong (levels) ...
    stripe_ac=-0.25,     # ... and alternate pixel to pixel (lag-1 correlation along x or y at most this)
    stripe_rmax=28.0,    # pixels near fine detail this strong (levels) are text or edges, not grain: left out
    stripe_tiles=0.2,    # this share of the flat tiles striped makes a striped sample
    stripe_min=2,        # samples (1 s apart at most) make a moment
)
KR = cv2.getStructuringElement(cv2.MORPH_RECT, (9, 9))


def fmt(s):
    return f"{int(s // 60)}:{s % 60:05.2f}"


def decode(path, t0, t1):
    cmd = ["ffmpeg", "-v", "error", "-threads", "2", "-ss", str(t0), "-i", path]
    if t1:
        cmd += ["-t", str(t1 - t0)]
    cmd += ["-vf", f"scale={AW}:{AH}:flags=area", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"]
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE, bufsize=AW * AH * 12)
    n = AW * AH * 3
    while True:
        b = p.stdout.read(n)
        if len(b) < n:
            break
        yield np.frombuffer(b, np.uint8).reshape(AH, AW, 3)
    p.wait()


def edges(g):
    b = cv2.GaussianBlur(g, (0, 0), 0.8).astype(np.float32)
    return np.hypot(cv2.Sobel(b, cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(b, cv2.CV_32F, 0, 1, ksize=3)) / 4


def ridges(bgr, g):
    """Thin lines brighter or more saturated than what's around them."""
    s = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)[..., 1]
    return (cv2.morphologyEx(g, cv2.MORPH_TOPHAT, KR) > 28) | (cv2.morphologyEx(s, cv2.MORPH_TOPHAT, KR) > 60)


def converging(mask, tol=5.0):
    """Long straight non-axis lines in mask, and the most of them whose lines pass within tol px of one point."""
    s = cv2.HoughLinesP(mask.astype(np.uint8) * 255, 1, np.pi / 360, 50, minLineLength=90, maxLineGap=3)
    L = []
    for x1, y1, x2, y2 in ([] if s is None else s[:, 0]):
        a = abs(np.degrees(np.arctan2(y2 - y1, x2 - x1))) % 180
        if min(a, 180 - a, abs(a - 90)) > 6:  # cards, text and rules are axis-aligned; speed lines are not
            A, B = float(y2 - y1), float(x1 - x2)
            n = np.hypot(A, B)
            L.append((A / n, B / n, -(A * x1 + B * y1) / n))
    if len(L) < 4:
        return 0
    L = np.array(L)
    rng = np.random.default_rng(7)
    best = 0
    for _ in range(150):
        i, j = rng.choice(len(L), 2, replace=False)
        p = np.cross(L[i], L[j])
        if abs(p[2]) < 1e-9:
            continue
        best = max(best, int((np.abs(L[:, 0] * p[0] / p[2] + L[:, 1] * p[1] / p[2] + L[:, 2]) < tol).sum()))
    return best


def analyse(path, t0=0.0, t1=None):
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST)
    gx, gy = np.meshgrid(np.arange(AW, dtype=np.float32), np.arange(AH, dtype=np.float32))
    rows, prev, prev_r = [], None, None
    blk, stillq, alts = [], [], []  # flicker: last 3 block-mean images (24x24 px blocks), "holds still" masks, swings
    for i, bgr in enumerate(decode(path, t0, t1)):
        cur = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
        B = cv2.GaussianBlur(cur, (0, 0), 1.5).astype(np.float32).reshape(AH // 8, 8, AW // 8, 8).mean(axis=(1, 3))
        tb = cv2.resize(cur, (80, 45), interpolation=cv2.INTER_AREA).astype(np.float32).ravel()
        r = {"i": i, "t": t0 + i / FPS, "flat": tb.std() < 6}  # flat: the bottom of a dip through dark
        rid = None
        if prev is not None:
            flow = dis.calc(prev, cur, None)
            mag = np.hypot(flow[..., 0], flow[..., 1]) * SC
            back = cv2.remap(cur, gx + flow[..., 0], gy + flow[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
            pf = prev.astype(np.float32)
            x, y = back.ravel()[::7], pf.ravel()[::7]
            vx = x.var()
            a = ((x - x.mean()) * (y - y.mean())).mean() / vx if vx > 1e-3 else 1.0  # gain and offset: fades
            res = np.abs(pf - (a * back + (y.mean() - a * x.mean())))
            e = edges(prev) > T["edge"]
            ta = cv2.resize(prev, (80, 45), interpolation=cv2.INTER_AREA).astype(np.float32).ravel()
            corr = float(np.corrcoef(ta, tb)[0, 1]) if ta.std() > 2 and tb.std() > 2 else 0.0
            med, p90 = np.percentile(mag, [50, 90])
            emed = float(np.median(mag[e])) if e.sum() >= 500 else float(med)  # the speed of the picture's edges
            r.update(med=float(med), p90=float(p90), emed=emed, fast=float((e & (mag > T["sweep_px"])).mean()),
                     inc=float((e & (res > T["strobe_res"])).mean()), corr=corr)
            bm = mag.reshape(AH // 8, 8, AW // 8, 8).max(axis=(1, 3))
            stillq.append((bm < T["flick_still"]) & (med < 1.0) & (p90 < 4.0))
            if med > 6 or r["inc"] > 0.03 or i % 3 == 0:  # thin bright lines that stay put (calm frames: a sample)
                rid = ridges(bgr, cur)
                if prev_r is None:
                    prev_r = ridges(prev_bgr, prev)
                r["streak"] = converging(rid & cv2.dilate(prev_r.astype(np.uint8), None).astype(bool))
        else:
            stillq.append(np.zeros(B.shape, bool))
        blk.append(B)
        if len(blk) > 3:
            blk.pop(0)
            stillq.pop(0)
        if len(blk) == 3:
            d1, d2 = blk[1] - blk[0], blk[2] - blk[1]
            lo = np.minimum(np.abs(d1), np.abs(d2))  # there and back: two states, not a counter stepping on
            alts.append((d1 * d2 < 0) & (lo > T["flick_amp"]) & (np.abs(d1 + d2) < 0.5 * lo) & stillq[1] & stillq[2])
        else:
            alts.append(np.zeros(B.shape, bool))
        if len(alts) > T["flick_win"]:
            alts.pop(0)
        per = (np.sum(alts, axis=0) >= T["flick_count"]).astype(np.uint8)
        r["flicker"], r["box"] = 0, None
        if per.any():
            n, lab, st, cen = cv2.connectedComponentsWithStats(per, connectivity=8)
            k = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
            r["flicker"] = int(st[k, cv2.CC_STAT_AREA])
            r["box"] = [int(v * 8 * SC) for v in st[k, :4]]
            x, y, w, h = (int(v * 8) for v in st[k, :4])
            c = cur[y:y + h, x:x + w].astype(np.float32)
            r["text"] = float((np.abs(c - cv2.GaussianBlur(c, (0, 0), 2.0)) > 40).mean())  # glyph strokes: a counter
        rows.append(r)
        prev, prev_bgr, prev_r = cur, bgr, rid
    # a cut: one pair of frames that don't correlate while the pairs either side do (a fast move decorrelates every
    # pair in a row, so it is never taken for a cut). Frames near a cut or a dip are not judged.
    cs = [r.get("corr", 1.0) for r in rows]
    for k, r in enumerate(rows):
        nb = [cs[j] for j in (k - 1, k + 1) if 0 < j < len(rows)]
        r["cut"] = "corr" in r and cs[k] < 0.75 and all(c > cs[k] + 0.2 for c in nb)
    shot = 0
    for k, r in enumerate(rows):
        if r["cut"] or r["flat"]:
            shot += 1
            for j in range(max(0, k - 4), min(len(rows), k + 5)):
                rows[j]["near_cut"] = True
        r["shot"] = shot
    # motion jitter: in a smooth move the picture's speed changes gently; under strobing it jumps about
    med = np.array([r.get("emed", r.get("med", 0.0)) for r in rows])
    d2 = np.zeros(len(rows))
    d2[1:-1] = np.abs(med[2:] - 2 * med[1:-1] + med[:-2])
    for k, r in enumerate(rows):
        lo, hi = max(1, k - 4), min(len(rows), k + 5)
        w = rows[lo:hi]
        if hi - lo < 9 or any(x.get("near_cut") for x in w):
            r["jit"] = 0.0
            continue
        m = med[lo:hi].mean()
        r["jit"] = float(d2[lo:hi].mean() / (m + 3)) if m > T["jitter_med"] else 0.0
    return rows


def runs(rows, pred, min_run, gap):
    out, last = [], -99
    for k, r in enumerate(rows):
        if pred(r):
            if out and k - last <= gap + 1:
                out[-1][1] = k
            else:
                out.append([k, k])
            last = k
    return [(a, b) for a, b in out if b - a + 1 >= min_run]


def detect(rows):
    ok = lambda r: "med" in r and not r.get("near_cut")
    sweep = lambda r: ok(r) and (r["fast"] >= T["sweep_area"] or r["med"] >= T["sweep_med"])
    strobe = lambda r: ok(r) and r["inc"] >= T["strobe_area"] and r["med"] >= T["strobe_med"]
    for a, b in runs(rows, lambda r: r.get("jit", 0) > T["jitter"], T["jitter_run"], 3):
        for r in rows[a:b + 1]:
            r["jittery"] = True
    ev = []
    for a, b in runs(rows, lambda r: sweep(r) or strobe(r) or r.get("jittery"), T["min_run"], 9):
        seg = rows[a:b + 1]
        sw, st, jt = [r for r in seg if sweep(r)], [r for r in seg if strobe(r)], [r for r in seg if r.get("jittery")]
        if len(sw) + len(st) + len(jt) < T["min_run"]:
            continue
        parts = []
        if sw:
            parts.append(f"sweep: lines over {100 * max(r['fast'] for r in sw):.0f}% of the frame move >{T['sweep_px']:.0f} px/frame, picture up to {max(r['med'] for r in sw):.0f} px/frame")
        if st:
            parts.append(f"strobe: lines over {100 * max(r['inc'] for r in st):.0f}% of the frame jump more than their spacing")
        if jt:
            parts.append(f"strobe: the motion jumps about frame to frame for {len(jt) / FPS:.1f} s (aliasing)")
        pk = max(seg, key=lambda r: max(r["fast"], r["inc"]) if "med" in r else 0)
        ev.append({"kind": "LINES", "a": a, "b": b, "what": "; ".join(parts), "peak": pk["i"]})
    for a, b in runs(rows, lambda r: r.get("flicker", 0) >= T["flick_region"] and not r.get("near_cut") and r.get("text", 0) < T["flick_text"], 2, 3):
        pk = max(rows[a:b + 1], key=lambda r: r["flicker"])
        x, y, w, h = pk["box"]
        ev.append({"kind": "FLICKER", "a": max(0, a - T["flick_win"] + 2), "b": b, "peak": pk["i"] - 1, "box": pk["box"],
                   "what": f"a {w}x{h} px patch at ({x + w // 2}, {y + h // 2}) flips brighter/darker every 1-3 frames while nothing moves there (z-fighting?)"})
    rush = np.zeros(len(rows), bool)  # speed lines only count while the picture rushes: inside a LINES moment
    for e in ev:
        rush[e["a"]:e["b"] + 1] = True
    def hot(k):
        r = rows[k]
        if not (rush[k] and ok(r) and r.get("streak", 0) >= T["streak_lines"]):
            return False
        calm = [q["streak"] for q in rows[max(0, k - 90):k + 91] if q["shot"] == r["shot"] and "streak" in q and q.get("med", 99) <= 6]
        r["base"] = float(np.median(calm)) if calm else 0.0
        return r["streak"] >= r["base"] + T["streak_rise"]
    hk = [k for k in range(len(rows)) if hot(k)]
    hs = set(hk)
    for a, b in runs([{"h": k in hs} for k in range(len(rows))], lambda r: r["h"], 1, 6):
        h = [rows[k] for k in hk if a <= k <= b]
        if len(h) >= T["streak_frames"]:
            ev.append({"kind": "STREAK", "a": a, "b": b, "peak": max(h, key=lambda r: r["streak"])["i"],
                       "what": f"up to {max(r['streak'] for r in h)} thin bright lines stay put and converge on one point while the picture rushes (the calm shot: {h[0]['base']:.0f}): speed lines"})
    ev.sort(key=lambda e: e["a"])
    return ev


def stripe_tiles(g):
    """(d) Share of the flat 240x180 tiles whose fine detail alternates pixel to pixel; and the worst tile."""
    g = g.astype(np.float32)
    b = cv2.blur(g, (5, 5))
    r = g - b
    flat = (np.abs(cv2.Sobel(b, cv2.CV_32F, 1, 0)) + np.abs(cv2.Sobel(b, cv2.CV_32F, 0, 1))) < 6
    flat &= cv2.dilate(np.abs(r), np.ones((3, 3), np.uint8)) < T["stripe_rmax"]  # small text alternates too: leave it out
    flat[:4] = flat[-4:] = False
    flat[:, :4] = flat[:, -4:] = False
    rx, ry, rr = r * np.roll(r, -1, 1), r * np.roll(r, -1, 0), r * r
    n, hit, worst = 0, 0, (1.0, None)
    for y in range(0, g.shape[0] - 179, 180):
        for x in range(0, g.shape[1] - 239, 240):
            f = flat[y:y + 180, x:x + 240]
            if f.mean() < 0.3:
                continue
            n += 1
            v = rr[y:y + 180, x:x + 240][f].mean()
            if v < T["stripe_sd"] ** 2:
                continue
            ac = min(rx[y:y + 180, x:x + 240][f].mean(), ry[y:y + 180, x:x + 240][f].mean()) / v
            if ac <= T["stripe_ac"]:
                hit += 1
                worst = min(worst, (ac, (x, y, 240, 180)), key=lambda w: w[0])
    return (hit / n if n else 0.0), worst[1]


def stripes(path, t0, t1):
    """(d) Sample every stripe_every-th frame at full size; returns [(t, share of striped tiles, worst tile)]."""
    cmd = ["ffmpeg", "-v", "error", "-threads", "2", "-ss", str(t0), "-i", path] + (["-t", str(t1 - t0)] if t1 else [])
    cmd += ["-vf", f"select='not(mod(n\\,{T['stripe_every']}))',scale=1920:1080", "-vsync", "0", "-f", "rawvideo", "-pix_fmt", "gray", "-"]
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE, bufsize=1920 * 1080 * 4)
    out, k = [], 0
    while True:
        b = p.stdout.read(1920 * 1080)
        if len(b) < 1920 * 1080:
            break
        share, box = stripe_tiles(np.frombuffer(b, np.uint8).reshape(1080, 1920))
        out.append((t0 + k * T["stripe_every"] / FPS, share, box))
        k += 1
    p.wait()
    return out


def stripe_events(samples, rows):
    """Turn striped samples into moments (row indices, like the other kinds)."""
    ev, on = [], [s for s in samples if s[1] >= T["stripe_tiles"]]
    groups = []
    for s in on:
        if groups and s[0] - groups[-1][-1][0] <= 1.0 + 1e-6:
            groups[-1].append(s)
        else:
            groups.append([s])
    t00, last = rows[0]["t"], len(rows) - 1
    idx = lambda t: min(last, max(0, int(round((t - t00) * FPS))))
    for g in groups:
        if len(g) < T["stripe_min"]:
            continue
        pk = max(g, key=lambda s: s[1])
        ev.append({"kind": "STRIPES", "a": idx(g[0][0]), "b": idx(g[-1][0]), "peak": idx(pk[0]), "box": pk[2], "zoom": True,
                   "what": f"1 px stripes over up to {100 * pk[1]:.0f}% of the flat picture (alternating pixel rows or columns): a broken grain/dither shader or shadow acne"})
    return ev


def chapters_for(path):
    d = os.path.dirname(os.path.abspath(path))
    for c in (os.path.join(d, "..", "chapters.json"), os.path.join(d, "chapters.json")):
        if os.path.exists(c):
            return json.load(open(c))
    return []


def still(path, t, out, box=None, zoom=False):
    """Proof still: the frame, and beside it the same frame with the too-fast or strobing lines in red
    (for STRIPES: the worst tile's fine detail, x10 in contrast and 4x in size)."""
    def grab(tt):
        b = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{max(0, tt):.3f}", "-i", path, "-frames:v", "1", "-f", "rawvideo",
                            "-pix_fmt", "bgr24", "-s", "1920x1080", "-"], capture_output=True).stdout
        return np.frombuffer(b, np.uint8).reshape(1080, 1920, 3) if len(b) == 1920 * 1080 * 3 else None
    a, b = grab(t - 1 / FPS), grab(t)
    if a is None or b is None:
        return
    if zoom and box:
        x, y, w, h = box
        g = cv2.cvtColor(b, cv2.COLOR_BGR2GRAY).astype(np.float32)
        detail = np.clip(128 + 10 * (g - cv2.blur(g, (5, 5))), 0, 255).astype(np.uint8)  # fine detail x10, so 1 px stripes show
        crop = cv2.cvtColor(cv2.resize(detail[y + 45:y + 135, x + 60:x + 180], (480, 360), interpolation=cv2.INTER_NEAREST), cv2.COLOR_GRAY2BGR)
        vis = cv2.resize(b, (960, 540))
        cv2.rectangle(vis, (x // 2, y // 2), ((x + w) // 2, (y + h) // 2), (40, 40, 230), 3)
        cv2.imwrite(out, np.hstack([vis, cv2.copyMakeBorder(crop, 90, 90, 0, 0, cv2.BORDER_CONSTANT, value=(255, 255, 255))]), [cv2.IMWRITE_JPEG_QUALITY, 92])
        return
    sa, sb = (cv2.resize(cv2.cvtColor(x, cv2.COLOR_BGR2GRAY), (AW, AH), interpolation=cv2.INTER_AREA) for x in (a, b))
    flow = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST).calc(sa, sb, None)
    gx, gy = np.meshgrid(np.arange(AW, dtype=np.float32), np.arange(AH, dtype=np.float32))
    res = np.abs(sa.astype(np.float32) - cv2.remap(sb, gx + flow[..., 0], gy + flow[..., 1], cv2.INTER_LINEAR).astype(np.float32))
    bad = (edges(sa) > T["edge"]) & ((np.hypot(flow[..., 0], flow[..., 1]) * SC > T["sweep_px"]) | (res > T["strobe_res"]))
    bad = cv2.resize(bad.astype(np.uint8), (1920, 1080), interpolation=cv2.INTER_NEAREST).astype(bool)
    vis = b.copy()
    vis[bad] = (0.35 * vis[bad] + 0.65 * np.array([40, 40, 230])).astype(np.uint8)
    if box:
        x, y, w, h = box
        cv2.rectangle(vis, (x - 12, y - 12), (x + w + 12, y + h + 12), (40, 40, 230), 6)
    cv2.imwrite(out, np.hstack([cv2.resize(b, (960, 540)), cv2.resize(vis, (960, 540))]), [cv2.IMWRITE_JPEG_QUALITY, 88])


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("video")
    ap.add_argument("--from", dest="t0", type=float, default=0.0)
    ap.add_argument("--to", dest="t1", type=float, default=None)
    ap.add_argument("--stills", help="write a proof still per moment (frame | too-fast lines in red)")
    ap.add_argument("--json", help="write the moments as JSON")
    ap.add_argument("--csv", help="write the per-frame measures")
    a = ap.parse_args()
    rows = analyse(a.video, a.t0, a.t1)
    if len(rows) < 10:
        print(f"motion_check: could not read {a.video}")
        sys.exit(2)
    ev = detect(rows)
    ev = sorted(ev + stripe_events(stripes(a.video, a.t0, a.t1), rows), key=lambda e: e["a"])
    if a.csv:
        keys = ["t", "med", "p90", "fast", "inc", "corr", "jit", "flicker", "streak", "cut", "flat", "near_cut"]
        with open(a.csv, "w") as f:
            f.write(",".join(keys) + "\n")
            for r in rows:
                f.write(",".join(f"{r[k]:.4f}" if isinstance(r.get(k), float) else str(r.get(k, "")) for k in keys) + "\n")
    chs = chapters_for(a.video)
    scene = lambda t: ([c["title"] for c in chs if c["t"] <= t + 1e-6] or [""])[-1]
    print(f"motion_check: {a.video}\n  {len(rows)} frames, {fmt(rows[0]['t'])}-{fmt(rows[-1]['t'])}. Limits: lines move <= {T['sweep_px']:.0f} px/frame "
          f"(over < {100 * T['sweep_area']:.0f}% of the frame), the picture <= {T['sweep_med']:.0f} px/frame; no strobing, flicker, speed lines or stripes")
    if a.stills:
        os.makedirs(a.stills, exist_ok=True)
    for e in ev:
        ta, tb = rows[e["a"]]["t"], rows[e["b"]]["t"]
        e["from"], e["to"], e["scene"] = round(ta, 2), round(tb, 2), scene(ta)
        print(f"  {fmt(ta)}-{fmt(tb)}  {e['kind']:<7} {e['what']}  [{e['scene']}]")
        if a.stills:
            e["still"] = os.path.join(a.stills, f"{e['kind'].lower()}_{int(ta // 60)}m{ta % 60:05.2f}.jpg")
            still(a.video, rows[0]["t"] + e["peak"] / FPS, e["still"], e.get("box"), e.get("zoom", False))
    if a.json:
        json.dump([{k: e.get(k) for k in ("from", "to", "kind", "what", "scene", "still")} for e in ev], open(a.json, "w"), indent=1)
    print(f"RESULT {'FIX' if ev else 'PASS'}" + (f" ({len(ev)} moment{'s' if len(ev) > 1 else ''})" if ev else ""))
    sys.exit(1 if ev else 0)


if __name__ == "__main__":
    main()
