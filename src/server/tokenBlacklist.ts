/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Blacklist en memoria para tokens JWT invalidados (logout, rechazo de cuenta).
 * Usa (email, iat) como clave canónica para evitar bypasses por encoding.
 * En producción debería usar Redis o similar; para demo alcanza en memoria.
 */

const MAX_ENTRIES = 10_000;

interface BlacklistEntry {
  expiresAt: number;
}

const blacklisted = new Map<string, BlacklistEntry>();

const CLEANUP_INTERVAL_MS = 10 * 60 * 1000;

setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of blacklisted) {
    if (entry.expiresAt <= now) blacklisted.delete(key);
  }
}, CLEANUP_INTERVAL_MS).unref();

function makeKey(email: string, iat: number): string {
  return `${email.toLowerCase().trim()}:${iat}`;
}

export const TokenBlacklist = {
  add(email: string, iat: number, expMs: number) {
    if (blacklisted.size >= MAX_ENTRIES) {
      const now = Date.now();
      for (const [key, entry] of blacklisted) {
        if (entry.expiresAt <= now) blacklisted.delete(key);
      }
    }
    if (blacklisted.size >= MAX_ENTRIES) return;
    blacklisted.set(makeKey(email, iat), { expiresAt: expMs });
  },

  isBlacklisted(email: string, iat: number): boolean {
    const entry = blacklisted.get(makeKey(email, iat));
    if (!entry) return false;
    if (entry.expiresAt <= Date.now()) {
      blacklisted.delete(makeKey(email, iat));
      return false;
    }
    return true;
  },

  clear() {
    blacklisted.clear();
  },
};
