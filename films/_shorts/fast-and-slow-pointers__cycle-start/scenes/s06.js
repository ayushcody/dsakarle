// s06 "Your turn": late-morning light on the square; the list with 15 found-green and the runners on it, behind the end
// card: "Step through it yourself" with the Stage track named exactly as on the site (the trace's label).
import { endScene, X, LOOP } from "./fs.js";
const jx = X(LOOP);
export default function create(ctx) {
  return endScene(ctx, { cam: [{ t: 0, pos: [jx + 1.2, 19.5, 7.0], look: [jx + 1.2, 0.0, -2.2] }, { t: 0.2, pos: [jx + 1.0, 9.0, 19.0], look: [jx + 1.0, 1.0, -2.6], d: 4.2 }],
    rig: { back: { color: "#44403C" } } });
}
