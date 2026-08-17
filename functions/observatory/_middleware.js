// Observatory is a personal journal — hidden from the public site.
// See functions/lib/private-gate.js for how the unlock works.
import { privateGate } from "../lib/private-gate.js";

export const onRequest = privateGate;
