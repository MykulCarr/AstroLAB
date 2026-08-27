/* The Observatory's media files are as personal as the page that shows them.
   Gating the page alone left every capture downloadable at /media/<name> by
   anyone who guessed — or who read /api/captures, which used to hand out the
   paths. See functions/lib/private-gate.js.

   Worth knowing before you loosen this: uploads keep the original file byte for
   byte (assets/admin.js posts the File as-is; only the thumbnail is re-encoded
   through a canvas, which is what strips metadata). So an original still
   carries whatever EXIF the camera wrote — including GPS, if it came off a
   phone. That is fine behind the gate and would not be fine in front of it. */
import { privateGate } from "../lib/private-gate.js";

export const onRequest = privateGate;
