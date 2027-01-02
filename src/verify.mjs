/**
 * Zero-dependency Ed25519 (EdDSA) JWKS Verifier for MCPMesh signed verdicts & policy receipts.
 * Uses Node.js built-in `node:crypto` exclusively.
 */

import crypto from 'node:crypto';

/**
 * Verifies an EdDSA signed verdict or policy receipt against a JWKS document.
 * Signatures are computed over the raw UTF-8/ASCII bytes of `payload_b64`.
 *
 * @param {object | null | undefined} receipt
 * @param {{ keys?: Array<Record<string, unknown>> } | null | undefined} jwks
 * @returns {boolean}
 */
export function verifyEd25519Receipt(receipt, jwks) {
  try {
    if (!receipt || typeof receipt !== 'object') return false;
    if (receipt.alg !== 'EdDSA') return false;
    if (typeof receipt.payload_b64 !== 'string' || !receipt.payload_b64) return false;
    if (typeof receipt.sig_ed25519_b64u !== 'string' || !receipt.sig_ed25519_b64u) return false;
    const keys = Array.isArray(jwks?.keys) ? jwks.keys : [];
    const jwk =
      keys.find((k) => k?.kty === 'OKP' && k?.crv === 'Ed25519' && (!receipt.kid || k.kid === receipt.kid)) ||
      keys.find((k) => k?.kty === 'OKP' && k?.crv === 'Ed25519');
    if (!jwk) return false;
    const pubKey = crypto.createPublicKey({ key: jwk, format: 'jwk' });
    const sig = Buffer.from(receipt.sig_ed25519_b64u, 'base64url');
    return crypto.verify(null, Buffer.from(receipt.payload_b64, 'utf8'), pubKey, sig);
  } catch {
    return false;
  }
}

/**
 * Creates a memoized JWKS loader bound to a single MCPMesh base URL.
 */
export function createJwksLoader({ baseUrl, fetchImpl = globalThis.fetch, ttlMs = 3_600_000 }) {
  let cached = null;
  let cachedAt = 0;

  return async function getJwks() {
    if (cached && Date.now() - cachedAt < ttlMs) return cached;
    const res = await fetchImpl(`${baseUrl}/.well-known/jwks.json`, {
      headers: { Accept: 'application/json', 'User-Agent': 'mcpmesh-mcp/2.3.0' },
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return cached;
    const json = await res.json();
    if (json && Array.isArray(json.keys)) {
      cached = json;
      cachedAt = Date.now();
    }
    return cached;
  };
}
