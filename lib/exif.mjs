/* ============================================================
   Minimal, dependency-free EXIF reader for JPEG bytes.
   Pulls the few fields useful for an astrophoto: capture date,
   shutter, aperture, ISO. Best-effort — returns {} on anything odd.
   ============================================================ */
export function parseExif(b) {
  try {
    if (!b || b[0] !== 0xFF || b[1] !== 0xD8) return {};
    let o = 2;
    while (o + 4 < b.length) {
      if (b[o] !== 0xFF) break;
      const marker = b[o + 1];
      if (marker === 0xDA) break; // start of scan — no more metadata
      const len = (b[o + 2] << 8) | b[o + 3];
      if (marker === 0xE1 && b[o + 4] === 0x45 && b[o + 5] === 0x78 && b[o + 6] === 0x69 && b[o + 7] === 0x66 && b[o + 8] === 0x00) {
        return readTiff(b, o + 10);
      }
      o += 2 + len;
    }
  } catch {}
  return {};
}

function readTiff(b, s) {
  if (s + 8 > b.length) return {};
  const le = b[s] === 0x49;
  const u16 = (p) => le ? (b[p] | (b[p + 1] << 8)) : ((b[p] << 8) | b[p + 1]);
  const u32 = (p) => le ? (b[p] + b[p + 1] * 256 + b[p + 2] * 65536 + b[p + 3] * 16777216)
                        : (b[p] * 16777216 + b[p + 1] * 65536 + b[p + 2] * 256 + b[p + 3]);
  const tsize = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };
  const ascii = (p, c) => { let r = ""; for (let i = 0; i < c - 1 && p + i < b.length; i++) { const ch = b[p + i]; if (!ch) break; r += String.fromCharCode(ch); } return r.trim(); };
  const rational = (p) => { const n = u32(p), d = u32(p + 4); return d ? n / d : 0; };
  const entryVal = (e) => { const type = u16(e + 2), count = u32(e + 4); return (tsize[type] || 1) * count <= 4 ? e + 8 : s + u32(e + 8); };
  const walk = (ifd, fn) => {
    if (ifd < s || ifd + 2 > b.length) return;
    const n = u16(ifd);
    for (let i = 0; i < n; i++) { const e = ifd + 2 + i * 12; if (e + 12 > b.length) break; fn(u16(e), u16(e + 2), u32(e + 4), entryVal(e), e); }
  };

  const out = {};
  let exifOff = 0;
  walk(s + u32(s + 4), (tag, type, count, vp, e) => {
    if (tag === 0x8769) exifOff = s + u32(e + 8);          // ExifIFD pointer
    else if (tag === 0x0132) out.date = fmtDate(ascii(vp, count)); // DateTime (fallback)
  });
  if (exifOff) walk(exifOff, (tag, type, count, vp) => {
    if (tag === 0x9003) out.date = fmtDate(ascii(vp, count)); // DateTimeOriginal (preferred)
    else if (tag === 0x829A) out.exposure = fmtShutter(rational(vp)); // ExposureTime
    else if (tag === 0x829D) out.fNumber = round1(rational(vp));      // FNumber
    else if (tag === 0x8827) out.iso = u16(vp);                       // ISO
  });
  return out;
}

const round1 = (x) => Math.round(x * 10) / 10;
const fmtDate = (s) => { const m = String(s).match(/(\d{4})[:\-](\d{2})[:\-](\d{2})/); return m ? `${m[1]}-${m[2]}-${m[3]}` : ""; };
const fmtShutter = (sec) => !sec ? "" : sec >= 1 ? `${round1(sec)}s` : `1/${Math.round(1 / sec)}s`;

/** Build a one-line "1/250s · ISO 100 · f/1.8" from parsed EXIF. */
export function exifExposureLine(ex) {
  const p = [];
  if (ex.exposure) p.push(ex.exposure);
  if (ex.iso) p.push(`ISO ${ex.iso}`);
  if (ex.fNumber) p.push(`f/${ex.fNumber}`);
  return p.join(" · ");
}
