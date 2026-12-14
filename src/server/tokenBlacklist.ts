/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Blacklist en memoria para tokens JWT invalidados (logout, rechazo de cuenta).
 * En producción debería usar Redis o similar; para demo alcanza en memoria.
 * Los tokens se limpian automáticamente al expirar.
 */

const blacklisted = new Map<string, number>();

const CLEANUP_INTERVAL_MS = 10 * 60 * 1000;

setInterval(() => {
  const now = Date.now();
  for (const [token, expiresAt] of blacklisted) {
    if (expiresAt <= now) blacklisted.delete(token);
  }
}, CLEANUP_INTERVAL_MS).unref();

export const TokenBlacklist = {
  add(token: string, expiresAtMs?: number) {
    const ttl = expiresAtMs ?? Date.now() + 8 * 60 * 60 * 1000;
    blacklisted.set(token, ttl);
  },

  isBlacklisted(token: string): boolean {
    const expiresAt = blacklisted.get(token);
    if (expiresAt === undefined) return false;
    if (expiresAt <= Date.now()) {
      blacklisted.delete(token);
      return false;
    }
    return true;
  },

  clear() {
    blacklisted.clear();
  },
};
