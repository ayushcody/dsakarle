// adj.js: the Build-the-lists short's picture (s01-s06). The trace's five villages and five roads on the valley floor,
// a wooden signpost by each village (blank until the signature fills it with the trace's list), and on the Stage the
// neighbour-lists card docked right with the trace's own rows; the newest entry pops in amber.
import { THREE, E, ramp, win, lerp, clamp, pin, pill, text, graphView, layout, cardHtml, cap, G, D, N, graphState, frameOf, mono, dock } from "./gk.js";

export const POS = layout(G, { sx: 1.95, sz: 2.4, cx: -2.8, cz: 0.4 });
export const MID = [-2.8, 0.4]; // the graph's centre

/** A wooden signpost by a village: post + board, and a pill with the list on the board. */
function signpost(W, x, z) {
  const wood = new THREE.MeshStandardMaterial({ color: new THREE.Color("#7A5A3E"), roughness: 0.8, transparent: true });
  const boardM = new THREE.MeshStandardMaterial({ color: new THREE.Color("#D9B98C"), roughness: 0.8, transparent: true });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.5, 10), wood); post.position.set(x, 0.75, z); post.castShadow = true;
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.42, 0.07), boardM); board.position.set(x, 1.32, z + 0.02); board.castShadow = true;
  W.scene.add(post, board);
  const lab = pill(W, "", { size: 46, font: "mono", weight: 700, color: W.P.ink, style: `border:3px solid ${W.P.amber}` });
  return {
    set(s = {}) {
      const f = s.fade ?? 1; post.visible = board.visible = f > 0.01; wood.opacity = boardM.opacity = f;
      const g = s.glow ?? 0; boardM.emissive = boardM.emissive || new THREE.Color(); boardM.emissive.set(W.P.amber); boardM.emissiveIntensity = 0.25 * g;
      if (s.label !== undefined) text(lab, s.label);
      const hot = s.hot ?? 0; lab.style.borderColor = hot > 0.5 ? W.P.coral : W.P.amber;
      pin(W, lab, [x, 1.36, z + 0.1], f * (s.labelOp ?? 0), { refDist: s.refDist ?? 12, scale: lerp(0.85, 1, s.pop ?? 1) * (1 + 0.18 * hot) });
    },
  };
}
export function signposts(W) {
  const S = D.nodes.map((n) => { const [x, z] = POS[n.i]; return signpost(W, x + 1.25, z + 0.35); });
  return S;
}

/** The picture: villages + roads (graphView), the neighbour lists card and the entries line. */
export function pic(W) {
  const P = W.P, gv = graphView(W, G, { pos: POS, houses: 2, badgeDx: 0.95, badgeDz: 0.45 });
  const lists = dock(W);
  return {
    gv,
    /** draw frame fp. s: {houses, world (0..1, 1 = valley look: no badges, no faded edges), listOp, listX, edge override fn, glow} */
    set(t, fp, s = {}) {
      const F = frameOf(fp), k = Math.round(clamp(fp, 0, N - 1)), prev = D.frames[Math.max(0, k - 1)];
      const st = graphState(P, F, { gone: lerp(0.22, 1, s.world ?? 0) });
      if (s.world) { Object.keys(st.edge).forEach((e) => { if (st.edge[e].fade !== undefined) st.edge[e].fade = lerp(st.edge[e].fade, 1, s.world); }); }
      if (s.edge) s.edge(st.edge, F);
      if (s.node) s.node(st.node, F);
      gv.set({ ...st, badgeOp: (s.badgeOp ?? 1) * (1 - (s.world ?? 0)), houses: s.houses ?? 0, glow: s.glow ?? 0.1, t, refDist: 12 });
      const added = (i) => k > 0 && F.lists[i].length > prev.lists[i].length;
      const rowHtml = (l, i) => `<div style="display:flex;align-items:center;gap:10px;margin-top:${i ? 8 : 0}px;min-height:76px">
        <div style="width:58px;font-family:'JetBrains Mono',monospace;font-size:52px;font-weight:700;color:${P.ink3}">${i}</div>
        ${l.length ? l.map((v, j) => { const hot = added(i) && j === l.length - 1; return `<div style="width:72px;height:72px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-family:'JetBrains Mono',monospace;font-size:52px;font-weight:700;color:${hot ? "#fff" : P.ink};background:${hot ? P.amber : P.raised};border:2px solid ${hot ? P.amber : P.edge}">${v}</div>`; }).join("")
          : `<div style="width:72px;height:72px;border-radius:12px;border:2px dashed ${P.rule}"></div>`}</div>`;
      const done = F.at === "done";
      lists.set(cardHtml(P, `${cap(P, "neighbour lists")}<div style="margin-top:8px;min-width:330px">${F.lists.map(rowHtml).join("")}</div>
        <div style="margin-top:10px;border-top:2px solid ${P.rule};padding-top:8px;font-size:40px;font-weight:650;color:${done ? P.foundInk : P.ink2}">entries ${mono(String(F.vars.entries), done ? P.foundInk : P.ink, 56)}</div>`, { align: "left", pad: "14px 26px", edge: done ? P.found : P.rule }),
        s.listX ?? 1880, 250, s.listOp ?? 1, { ax: -100, ay: 0 });
      return F;
    },
  };
}
