// s06 "Your turn": late-morning light on the square; the list with 3 found-green behind the end card: "Step through it
// yourself" with the Stage track named exactly as on the site (the trace's label).
import { endScene, X } from "./fs.js";
export default function create(ctx) {
  return endScene(ctx, { cam: [{ t: 0, pos: [X(2), 6.4, 17.6], look: [X(2), 1.0, -0.8] }, { t: 0.2, pos: [X(2) - 0.6, 5.6, 18.6], look: [X(2) - 0.4, 2.0, -1.0], d: 3.6 }] });
}
