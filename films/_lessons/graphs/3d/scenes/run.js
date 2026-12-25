// run.js: turns one topo-sort trace frame (data.js order/cycle frames) into graphView state, for s06 and s07.
//   topo(P, frames, f, since) -> { node, edge, badge, badgeColor, lock, lockDrop }
// marks: focus (node taken) coral + halo; compare (waiting in the queue) indigo; visited (already in the order) dimmed;
// changed (a lock just fell) amber; found green; error red. Roads: changed = being erased (amber glow), discarded = erased
// (faded), error = red glow. Locks: one per arrow still pointing in (the frame's indegree); a falling lock on "drop".
export function topo(P, F, f, since) {
  const fr = F[f], node = {}, edge = {}, badge = {}, badgeColor = {}, lock = {}, lockDrop = {};
  const R = { focus: P.coral, compare: P.indigo, found: P.found, changed: P.amber, error: P.error };
  fr.indeg.forEach((d, i) => { badge[i] = `in ${d}`; lock[i] = d; });
  Object.entries(fr.marks).forEach(([i, r]) => {
    if (r === "visited") node[i] = { dim: 0.45, tint: P.found, tintK: 0.25 };
    else node[i] = { tint: R[r], tintK: r === "changed" ? 0.7 : 0.75, halo: r === "focus" || r === "error" ? 1 : 0, haloColor: R[r] };
    if (r === "changed") badgeColor[i] = P.amberInk;
    if (r === "error") badgeColor[i] = P.error;
  });
  Object.entries(fr.roles).forEach(([k, r]) => {
    if (r === "discarded") edge[k] = { fade: 0.14 };
    else if (r === "changed") edge[k] = { color: P.amber, glow: 0.35 };
    else if (r === "error") edge[k] = { color: P.error, glow: 0.4 };
    else if (r === "found") edge[k] = { color: P.found, glow: 0.2 };
  });
  if (fr.at === "drop" && fr.v !== null) lockDrop[fr.v] = Math.min(1, since / 0.7);
  return { node, edge, badge, badgeColor, lock, lockDrop };
}
/** The index of the last frame whose start time is <= t. */
export const frameAt = (FT, t) => { let f = 0; FT.forEach((ft, i) => { if (t >= ft) f = i; }); return f; };
