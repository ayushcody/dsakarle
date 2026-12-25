# Every number on screen in the BFS & DFS film comes from this file's output (examples.json -> scenes/data.js),
# or from the site's own traces (../data/<track>/trace.json), which this file reads, re-runs and checks.
#   python3 code/examples.py   (from films/_lessons/bfs-dfs/3d; it asserts its own results)
import heapq, json, sys
from collections import deque
from pathlib import Path

HERE = Path(__file__).resolve().parent
FILM = HERE.parent
DATA = FILM.parent / "data"
REPO = FILM.parents[3]
TOPIC = json.loads((REPO / "content/topics/bfs-dfs.json").read_text())
TR = {t: json.loads((DATA / t / "trace.json").read_text()) for t in ("bfs-grid", "dfs-graph", "islands")}
UP, RIGHT, DOWN, LEFT = (-1, 0), (0, 1), (1, 0), (0, -1)


def part(fr, prefix):
    for p in fr["scene"]["parts"]:
        if p.get("title", "").startswith(prefix) or (prefix == "" and "title" not in p):
            return p["scene"]
    raise KeyError(prefix)


def grid_bfs(rows, s, order=(UP, RIGHT, DOWN, LEFT), mark_on_pop=False):
    """BFS on a grid ('#' = wall). Returns dist, pop order, and how many times a cell was put in the queue."""
    R, C = len(rows), len(rows[0])
    dist, q, pops, pushes = {s: 0}, deque([s]), [], 1
    done = set()
    while q:
        c = q.popleft()
        if mark_on_pop:
            if c in done:
                pops.append(c); continue
            done.add(c)
        pops.append(c)
        for dr, dc in order:
            n = (c[0] + dr, c[1] + dc)
            if not (0 <= n[0] < R and 0 <= n[1] < C) or rows[n[0]][n[1]] == "#":
                continue
            if mark_on_pop:
                if n in done:
                    continue
                dist.setdefault(n, dist[c] + 1); q.append(n); pushes += 1
            elif n not in dist:
                dist[n] = dist[c] + 1; q.append(n); pushes += 1
    return dist, pops, pushes


def grid_dfs_walk(rows, s, e, order):
    """Recursive DFS that stops at e. walk = every cell the explorer stands on, backtracks included."""
    R, C = len(rows), len(rows[0])
    seen, walk, path = {s}, [s], [s]

    def go(c):
        if c == e:
            return True
        for dr, dc in order:
            n = (c[0] + dr, c[1] + dc)
            if 0 <= n[0] < R and 0 <= n[1] < C and rows[n[0]][n[1]] != "#" and n not in seen:
                seen.add(n); walk.append(n); path.append(n)
                if go(n):
                    return True
                path.pop(); walk.append(c)
        return False

    go(s)
    return walk, path


def count_routes(R, C):
    """Every simple route corner to corner on an open R x C grid of cells (the brute force: try every route)."""
    seen = [[False] * C for _ in range(R)]
    sys.setrecursionlimit(10000)

    def go(r, c):
        if (r, c) == (R - 1, C - 1):
            return 1
        seen[r][c] = True; tot = 0
        for dr, dc in (UP, RIGHT, DOWN, LEFT):
            a, b = r + dr, c + dc
            if 0 <= a < R and 0 <= b < C and not seen[a][b]:
                tot += go(a, b)
        seen[r][c] = False
        return tot

    return go(0, 0)


# ================================================================ main track: bfs-grid (the Stage preset)
G = TR["bfs-grid"]
rows = G["preset"]["value"]["rows"]
assert rows == ["S..#", ".#..", "...E"], rows
dist, pops, _ = grid_bfs(rows, (0, 0))
assert dist[(2, 3)] == G["result"] == 5
assert [f"{r},{c}" for r, c in pops] == ["0,0", "0,1", "1,0", "0,2", "2,0", "1,2", "2,1", "1,3", "2,2", "2,3"]
bfs_frames = []
for fr in G["frames"]:
    g, q = part(fr, "Grid"), part(fr, "Queue")
    bfs_frames.append({"at": fr["at"], "rows": g["rows"], "vars": fr["vars"], "say": fr["say"],
                       "marks": {f"{m['r']},{m['c']}": m["role"] for m in g.get("marks", [])},
                       "ptr": {p["name"]: f"{p['r']},{p['c']}" for p in g.get("pointers", [])},
                       "queue": q.get("cells", []), "reached": fr["gauge"]["value"]})
# every stamped distance in the trace matches this BFS
for f in bfs_frames:
    for r, row in enumerate(f["rows"]):
        for c, v in enumerate(row):
            if isinstance(v, int):
                assert v == dist[(r, c)], (r, c, v)
# predict pause: the trace's frame 23 (next-from-queue: queue [2,1 1,3 2,2], answer 2,1)
PRED = next(p for p in G["predicts"] if p["frame"] == 23)
assert PRED["answer"] == "2,1" and bfs_frames[23]["queue"] == ["2,1", "1,3", "2,2"]
assert bfs_frames[24]["vars"]["cell"] == "2,1"
# the shortest path the last frame lights green
final = bfs_frames[-1]
green = [k for k, v in final["marks"].items() if v == "found"]
assert sorted(green) == sorted(["0,0", "0,1", "0,2", "1,2", "1,3", "2,3"]) and len(green) - 1 == 5
# self-test (from frame 21): (1,2) has distance 3; its new neighbour (2,2) gets 4
assert bfs_frames[22]["vars"]["cell"] == "1,2" and bfs_frames[22]["vars"]["dist"] == 3 and dist[(2, 2)] == 4
levels = {}
for (r, c), d in dist.items():
    levels.setdefault(d, []).append(f"{r},{c}")

# ================================================================ second track: dfs-graph
Dg = TR["dfs-graph"]
pv = Dg["preset"]["value"]
adj = {i: [] for i in range(pv["n"])}
for a, b in pv["edges"]:
    adj[a].append(b); adj[b].append(a)
for k in adj:
    adj[k].sort()
order, seen = [], set()


def dfs(u):
    seen.add(u); order.append(u)
    for v in adj[u]:
        if v not in seen:
            dfs(v)


dfs(pv["start"])
assert order == Dg["result"] == [0, 1, 3, 2, 4, 5]
# BFS on the same graph, for the side-by-side: order and distances
bd, bq, border = {0: 0}, deque([0]), []
while bq:
    u = bq.popleft(); border.append(u)
    for v in adj[u]:
        if v not in bd:
            bd[v] = bd[u] + 1; bq.append(v)
assert border == [0, 1, 2, 3, 4, 5] and [bd[i] for i in range(6)] == [0, 1, 1, 2, 3, 3]
dfs_frames = []
for fr in Dg["frames"]:
    g, st = part(fr, "Graph"), part(fr, "Call stack")
    dfs_frames.append({"at": fr["at"], "vars": fr["vars"], "say": fr["say"],
                       "marks": {m["id"]: m["role"] for m in g.get("marks", [])},
                       "edges": {f"{e['from']}-{e['to']}": e.get("role") for e in g["edges"]},
                       "badges": {b["id"]: b["text"] for b in g.get("badges", [])},
                       "ptr": next((p["target"] for p in g.get("pointers", [])), None),
                       "stack": st.get("items", []), "incoming": st.get("incoming")})
assert max(len(f["stack"]) for f in dfs_frames) == 4
nodes = {n["id"]: n["at"] for n in part(Dg["frames"][0], "Graph")["nodes"]}

# ================================================================ other track: islands (one shot)
I = TR["islands"]
isl_frames = []
for fr in I["frames"]:
    g, st = part(fr, "Grid"), part(fr, "")
    isl_frames.append({"at": fr["at"], "rows": g["rows"], "vars": fr["vars"],
                       "marks": {f"{m['r']},{m['c']}": m["role"] for m in g.get("marks", [])}, "stack": st.get("items", [])})
assert I["result"] == 4 and isl_frames[-1]["vars"]["count"] == 4

# ================================================================ cold open: the rumour (a friendship graph, BFS by hours)
# 0 starts it. Tara is 5, Arjun is 8. Friendships are two-way.
RUMOUR_EDGES = [(0, 1), (0, 2), (0, 3), (1, 4), (1, 5), (2, 5), (2, 6), (3, 7), (4, 8), (6, 9), (7, 9), (5, 6), (1, 2)]
rad = {i: [] for i in range(10)}
for a, b in RUMOUR_EDGES:
    rad[a].append(b); rad[b].append(a)
hour, rq = {0: 0}, deque([0])
while rq:
    u = rq.popleft()
    for v in sorted(rad[u]):
        if v not in hour:
            hour[v] = hour[u] + 1; rq.append(v)
by_hour = [sorted(k for k, h in hour.items() if h == x) for x in range(max(hour.values()) + 1)]
assert by_hour == [[0], [1, 2, 3], [4, 5, 6, 7], [8, 9]], by_hour
TARA, ARJUN = 5, 8
assert hour[TARA] == 2 and hour[ARJUN] == 3

# ================================================================ signature: the rice field and the hedge maze (same layout)
FIELD = ["S..#...",
         ".#.#.#.",
         ".#...##",
         ".###.#.",
         "......E"]
fd, fpops, _ = grid_bfs(FIELD, (0, 0))
E_CELL = (4, 6)
assert fd[E_CELL] == 10
rings = [sorted(f"{r},{c}" for (r, c), d in fd.items() if d == x) for x in range(max(fd.values()) + 1)]
# the explorer's habit: right, then up, then down, then left
walk, spath = grid_dfs_walk(FIELD, (0, 0), E_CELL, (RIGHT, UP, DOWN, LEFT))
back = sum(1 for i in range(1, len(walk)) if walk[i] in walk[:i])
assert len(spath) - 1 == 10 and back == 5, (len(spath), back)
dead_end = walk[walk.index((1, 6))]
assert dead_end == (1, 6)
open_cells = sum(ch != "#" for row in FIELD for ch in row)

# ================================================================ slow vs smart: try every route, or one ripple
routes = {f"{n}x{n}": count_routes(n, n) for n in (3, 4, 5, 6)}
assert routes == {"3x3": 12, "4x4": 184, "5x5": 8512, "6x6": 1262816}, routes
# the trace grid: every route from S to E vs BFS's 10 pops
def routes_in(rows, s, e):
    R, C = len(rows), len(rows[0]); seen = set()
    def go(c):
        if c == e: return 1
        seen.add(c); tot = 0
        for dr, dc in (UP, RIGHT, DOWN, LEFT):
            n = (c[0] + dr, c[1] + dc)
            if 0 <= n[0] < R and 0 <= n[1] < C and rows[n[0]][n[1]] != "#" and n not in seen:
                tot += go(n)
        seen.discard(c); return tot
    return go(s)
trace_routes = routes_in(rows, (0, 0), (2, 3))
open6 = ["......"] * 6
d6, p6, push6 = grid_bfs(open6, (0, 0))
assert len(p6) == 36 and push6 == 36

# ================================================================ traps
# 1. stamping late (on pop) lets cells be queued many times. Open 6 x 6 field, BFS from a corner.
_, pops_late, push_late = grid_bfs(open6, (0, 0), mark_on_pop=True)
assert push6 == 36 and push_late > push6
# 2. weighted roads: BFS counts roads, not kilometres (Dijkstra swaps the queue for a heap)
ROADS = {("Village", "Fort"): 10, ("Village", "Mill"): 2, ("Mill", "Well"): 2, ("Well", "Fort"): 2}
radj = {}
for (a, b), w in ROADS.items():
    radj.setdefault(a, []).append((b, w)); radj.setdefault(b, []).append((a, w))
# BFS: fewest roads
bpar, bq2 = {"Village": None}, deque(["Village"])
while bq2:
    u = bq2.popleft()
    for v, _ in radj[u]:
        if v not in bpar:
            bpar[v] = u; bq2.append(v)
bp, x = [], "Fort"
while x: bp.append(x); x = bpar[x]
bp.reverse()
bfs_km = sum(ROADS.get((a, b), ROADS.get((b, a))) for a, b in zip(bp, bp[1:]))
# Dijkstra: fewest kilometres
dk, pq, dpar = {"Village": 0}, [(0, "Village")], {"Village": None}
while pq:
    d, u = heapq.heappop(pq)
    if d > dk[u]: continue
    for v, w in radj[u]:
        if d + w < dk.get(v, 1e9):
            dk[v] = d + w; dpar[v] = u; heapq.heappush(pq, (d + w, v))
dp, x = [], "Fort"
while x: dp.append(x); x = dpar[x]
dp.reverse()
assert bp == ["Village", "Fort"] and bfs_km == 10 and dp == ["Village", "Mill", "Well", "Fort"] and dk["Fort"] == 6
# 3. recursion depth: CPython's default limit, a long corridor, recursive DFS fails, an explicit stack is fine
import subprocess
LIMIT = int(subprocess.run([sys.executable, "-c", "import sys; print(sys.getrecursionlimit())"], capture_output=True, text=True).stdout)
assert LIMIT == 1000
CORRIDOR = 5000
probe = subprocess.run([sys.executable, "-c", f"""
import sys
n = {CORRIDOR}; adj = {{i: [i + 1] for i in range(n - 1)}}; adj[n - 1] = []
seen = set()
def dfs(u):
    seen.add(u)
    for v in adj[u]:
        if v not in seen: dfs(v)
try:
    dfs(0); print('ok')
except RecursionError:
    print('RecursionError', len(seen))
seen2, st = set(), [0]
while st:
    u = st.pop()
    if u in seen2: continue
    seen2.add(u); st.extend(adj[u])
print(len(seen2))
"""], capture_output=True, text=True).stdout.split("\n")
rec_fail, rec_reached = probe[0].split()[0], int(probe[0].split()[1])
iter_reached = int(probe[1])
assert rec_fail == "RecursionError" and rec_reached < LIMIT and iter_reached == CORRIDOR, probe

# ================================================================ spot it (the lesson's examples and notWhen)
ex_titles = [e["title"] for e in TOPIC["examples"]]
assert ex_titles == ["Flood Fill", "Number of Islands", "Rotting Oranges"]

out = {
    "bfs": {"rows": rows, "frames": bfs_frames, "result": G["result"], "pops": [f"{r},{c}" for r, c in pops],
            "dist": {f"{r},{c}": d for (r, c), d in dist.items()}, "levels": levels,
            "predict": {"frame": 23, "prompt": PRED["prompt"], "answer": PRED["answer"]}},
    "dfs": {"n": pv["n"], "edges": pv["edges"], "nodes": nodes, "frames": dfs_frames, "order": order,
            "bfsOrder": border, "bfsDist": [bd[i] for i in range(6)]},
    "islands": {"frames": isl_frames, "result": I["result"]},
    "rumour": {"edges": RUMOUR_EDGES, "hour": [hour[i] for i in range(10)], "byHour": by_hour, "tara": TARA, "arjun": ARJUN},
    "field": {"rows": FIELD, "dist": {f"{r},{c}": d for (r, c), d in fd.items()}, "rings": rings, "end": "4,6",
              "walk": [f"{r},{c}" for r, c in walk], "path": [f"{r},{c}" for r, c in spath], "back": back,
              "open": open_cells, "bfsSteps": fd[E_CELL], "dfsSteps": len(spath) - 1},
    "race": {"routes": routes, "traceRoutes": trace_routes, "bfsCells": len(p6), "tracePops": len(pops)},
    "traps": {"lateGrid": "6x6", "pushEarly": push6, "pushLate": push_late,
              "roads": [[a, b, w] for (a, b), w in ROADS.items()], "bfsRoute": bp, "bfsKm": bfs_km,
              "dijkstraRoute": dp, "dijkstraKm": dk["Fort"],
              "limit": LIMIT, "corridor": CORRIDOR, "recReached": rec_reached, "iterReached": iter_reached},
    "spot": {"examples": ex_titles},
    "selftest": {"cell": "1,2", "d": 3, "next": "2,2", "answer": 4},
}
(HERE / "examples.json").write_text(json.dumps(out, indent=1))
(FILM / "scenes" / "data.js").write_text("// Generated from code/examples.json (python3 code/examples.py). Do not edit by hand.\nexport default "
                                          + json.dumps(out, separators=(",", ":")) + ";\n")
print("bfs pops:", out["bfs"]["pops"], "result", G["result"])
print("levels:", levels)
print("dfs order:", order, "bfs order:", border, "bfs dist:", out["dfs"]["bfsDist"])
print("rumour by hour:", by_hour)
print("field rings:", [len(r) for r in rings], "E at", fd[E_CELL], "dfs walk", len(walk), "backtracks", back, "open", open_cells)
print("routes:", routes, "trace grid routes:", trace_routes)
print("late marking pushes:", push_late, "vs", push6)
print("roads: BFS", bp, bfs_km, "km; Dijkstra", dp, dk["Fort"], "km")
print("recursion: limit", LIMIT, "recursive reached", rec_reached, "of", CORRIDOR, "; iterative", iter_reached)
