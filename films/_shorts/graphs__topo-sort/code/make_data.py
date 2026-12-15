"""Build scenes/data.js from the real tracer export (data/trace.json). Every value on screen comes from here.
    python3 code/make_data.py   (from anywhere; the same file in each Graphs short)
Per frame: the step (at), the trace's vars, node marks, edge roles, node badges, the gauge, node positions and the
parent arrows when the picture moves (union-find), and the side parts (neighbour lists, queue/order, dist, parent/size,
the sorted edge list) exactly as the Stage draws them.
Time and space: the lesson template when its tracer is this one; else the lesson's worked example that runs it; else
(no cost on the page for this tracer) the COST entry below, read off the site's own code / lesson text and asserted
here, so a change to that source fails the build. costFrom says which."""
import json, re
from pathlib import Path
F = Path(__file__).resolve().parent.parent
ROOT = F.parents[2]
tr = json.loads((F / "data/trace.json").read_text())
topic = json.loads((ROOT / "content/topics" / f"{tr['lesson']}.json").read_text())
code = lambda name: (ROOT / "content/code/graphs" / f"{name}.py").read_text()
nid = lambda s: int(str(s).lstrip("n"))


def cost_for(tracer):
    """(time, space, note, source) for tracers the Graphs page gives no cost for; each source is asserted."""
    if tracer == "graphs/build-adjacency":
        shape = json.dumps(topic["mentalModel"])
        assert "adjacency list takes O(V + E) space" in shape
        src = code("build-adjacency")
        assert src.count("for u, v in edges:") == 1 and "[[] for _ in range(n)]" in src  # V empty lists, one pass over the edges
        return ("O(V + E)", "O(V + E)", "V empty lists, one pass over E edges",
                "space: the Graphs page's (mental model: 'an adjacency list takes O(V + E) space'); time: the site's own code "
                "content/code/graphs/build-adjacency.py (V empty lists, then one loop over the E edges)")
    if tracer == "graphs/dijkstra":
        src = code("dijkstra")
        assert "while True:" in src and "for i in range(n):" in src and "adj[a].append" in src  # every pick scans all n nodes
        return ("O(V²)", "O(V + E)", "every pick scans all V nodes",
                "the site's own code content/code/graphs/dijkstra.py: up to V picks, each scanning all V nodes (O(V²), plus "
                "each edge tried from both ends, O(E) <= O(V²)); space: the adjacency lists O(V + E) plus dist/done O(V)")
    if tracer == "graphs/union-find":
        src = code("union-find")
        assert "if size[ra] < size[rb]:" in src and "parent[rb] = ra" in src  # union by size
        return ("O(log n)", "O(n)", "per find: smaller under bigger keeps trees short",
                "the site's own code content/code/graphs/union-find.py hangs the smaller group under the bigger (union by "
                "size), so a tree of s nodes is at most log2(s) tall and a find walks at most log2(n) hops (path compression "
                "only shortens that); space: parent and size, O(n)")
    if tracer == "graphs/kruskal":
        src = code("kruskal")
        assert "sorted(edges" in src and "ra = find(parent, a)" in src and "rb = find(parent, b)" in src
        return ("O(E log E)", "O(V + E)", "the sort; then one find per edge end",
                "the site's own code content/code/graphs/kruskal.py: one sort of the E edges (O(E log E)), then a find on "
                "both ends of each edge; space: parent O(V) + the sorted edge list O(E). Caveat: its plain find has no "
                "union by size, so the finds are only cheap with the Union-Find track's version")
    raise SystemExit(f"no cost source for {tracer}")


tpl = topic["template"]
if tpl.get("tracer") == tr["tracer"]:
    time, space, note = tpl["time"], tpl["space"], ""
    cost_from = f"lesson template ({tr['lesson']}.json template, tracer {tr['tracer']})"
else:
    ex = next((e for e in topic["examples"] if e.get("tracer") == tr["tracer"]), None)
    if ex:
        time, space, note = ex["time"], ex["space"], ""
        cost_from = f"lesson worked example '{ex['title']}' ({tr['lesson']}.json, tracer {tr['tracer']})"
    else:
        time, space, note, cost_from = cost_for(tr["tracer"])
track = next(t for t in topic["stage"]["tracks"] if t["tracer"] == tr["tracer"] and t.get("preset", 0) == tr["preset"]["index"])

g0 = tr["frames"][0]["scene"]["parts"][0]["scene"]
nodes = [{"i": nid(n["id"]), "label": n["label"], "col": n["at"]["col"], "row": n["at"]["row"]} for n in g0["nodes"]]
edges = [{"a": nid(e["from"]), "b": nid(e["to"]), **({"w": e["weight"]} if "weight" in e else {})} for e in g0["edges"]]


def cells(c):
    return [x["key"] if isinstance(x, dict) and "key" in x else x for x in c] if c is not None else []


frames = []
for i, f in enumerate(tr["frames"]):
    parts = f["scene"]["parts"]
    g = parts[0]["scene"]
    fr = {"i": i, "at": f["at"], "say": f["say"], "vars": f["vars"],
          "marks": {nid(m["id"]): m["role"] for m in g.get("marks", [])},
          "er": {f"{nid(e['from'])}-{nid(e['to'])}": e["role"] for e in g["edges"] if e.get("role")},
          "badges": {nid(b["id"]): b["text"] for b in g.get("badges", [])},
          "gauge": (f.get("gauge") or {}).get("value")}
    if tr["tracer"] == "graphs/union-find":  # the picture moves: positions and parent arrows per frame
        fr["pos"] = {nid(n["id"]): [n["at"]["col"], n["at"]["row"]] for n in g["nodes"]}
        fr["arrows"] = [[nid(e["from"]), nid(e["to"]), e.get("role")] for e in g["edges"]]
    for p in parts[1:]:
        sc = p["scene"]
        if sc["kind"] == "hash-map":
            fr["lists"] = [cells(b) for b in sc["buckets"]]
        else:
            fr[sc["label"]] = cells(sc.get("cells"))
    frames.append(fr)

g = tr["frames"][0].get("gauge") or {}
out = {"tracer": tr["tracer"], "label": track["label"], "track": track["id"], "preset": tr["preset"]["label"],
       "input": tr["preset"]["value"], "anchors": tr["anchors"], "predicts": tr["predicts"], "result": tr["result"],
       "time": time, "space": space, "costNote": note, "costFrom": cost_from,
       "directed": g0.get("directed", False), "nodes": nodes, "edges": edges,
       "gaugeLabel": g.get("label"), "gaugeMax": g.get("max"), "frames": frames}
(F / "scenes/data.js").write_text(f"// generated by code/make_data.py from data/trace.json ({tr['tracer']}, preset {tr['preset']['index']}). Don't edit.\nexport default " + json.dumps(out, indent=1, ensure_ascii=False) + ";\n")
print(tr["tracer"], "frames", len(frames), "| track", track["id"], repr(track["label"]), "| time", time, "| space", space, "| from", cost_from)
