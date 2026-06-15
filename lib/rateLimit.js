/**
 * In-memory sliding-window rate limiter.
 * Works per-serverless-instance (not shared across pods).
 * Replace the store with Redis for production multi-instance usage.
 */

const store = new Map(); // IP -> { count, resetAt }

/**
 * @param {Request} req  Next.js Request object
 * @param {{ limit?: number, window?: number }} opts
 *   limit  – max requests per window (default 60)
 *   window – window in ms (default 60_000)
 * @returns {{ success: boolean, remaining: number, reset: number }}
 */
export function rateLimit(req, { limit = 60, window = 60_000 } = {}) {
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    '127.0.0.1';

  const now = Date.now();
  const entry = store.get(ip);

  if (!entry || now > entry.resetAt) {
    store.set(ip, { count: 1, resetAt: now + window });
    return { success: true, remaining: limit - 1, reset: now + window };
  }

  entry.count += 1;

  if (entry.count > limit) {
    return { success: false, remaining: 0, reset: entry.resetAt };
  }

  return { success: true, remaining: limit - entry.count, reset: entry.resetAt };
}
