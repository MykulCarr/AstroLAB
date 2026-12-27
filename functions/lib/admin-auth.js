/* Token checks for the seed routes. Comparing SHA-256 digests rather than the raw strings
   keeps the comparison a fixed length, so how long it takes says nothing about how close a guess was. */

async function digest(value) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(value))));
}

/** Constant-time string equality. */
export async function secretEquals(a, b) {
  const [x, y] = await Promise.all([digest(a), digest(b)]);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}
