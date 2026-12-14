/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Revocación de tokens JWT por usuario.
 * Almacena un timestamp por email: todos los tokens con iat <= ese timestamp
 * se consideran revocados. Escala por número de usuarios, no de logouts.
 * En producción debería usar Redis o similar; para demo alcanza en memoria.
 */

const revokedBefore = new Map<string, number>();

function normalize(email: string): string {
  return email.toLowerCase().trim();
}

export const TokenBlacklist = {
  add(email: string, iat: number, _expMs: number) {
    const key = normalize(email);
    const current = revokedBefore.get(key) ?? 0;
    if (iat > current) {
      revokedBefore.set(key, iat);
    }
  },

  isBlacklisted(email: string, iat: number): boolean {
    const threshold = revokedBefore.get(normalize(email));
    if (threshold === undefined) return false;
    return iat <= threshold;
  },

  clear() {
    revokedBefore.clear();
  },
};
