// Telescope drives real hardware over a local bridge — owner-only.
// See functions/lib/private-gate.js for how the unlock works.
import { privateGate } from "../lib/private-gate.js";

export const onRequest = privateGate;
