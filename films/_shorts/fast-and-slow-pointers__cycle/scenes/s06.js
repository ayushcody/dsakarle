// s06 "Your turn": the fog gone, the square in clear morning light; the proved loop (green) and the runners on -4 behind
// the end card: "Step through it yourself" with the Stage track named exactly as on the site (the trace's label).
import { endScene, X, N, LOOP } from "./fs.js";
const mid = (X(LOOP) + X(N - 1)) / 2;
export default function create(ctx) {
  return endScene(ctx, { cam: [{ t: 0, pos: [mid + 4.0, 9.0, 14.0], look: [mid, 0.4, -2.6] }, { t: 0.2, pos: [mid + 1.0, 8.0, 17.5], look: [mid - 1.0, 1.2, -2.6], d: 3.6 }],
    rig: { arrowColor: (i) => (i >= LOOP ? "#2F8F4E" : undefined) } });
}
