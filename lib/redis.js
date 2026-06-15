/**
 * Redis stub — all methods are no-ops.
 * Swap this out for a real ioredis / Upstash client when ready.
 *
 * Usage:
 *   import redis from '@/lib/redis';
 *   await redis.get('key');    // returns null
 *   await redis.set('k','v'); // no-op
 *   await redis.del('key');   // no-op
 */

const warn = (method) =>
  console.warn(`[Redis stub] ${method} called — no Redis connection configured.`);

const redis = {
  get:    async (key)        => { warn('get');    return null; },
  set:    async (key, value, ...args) => { warn('set');    return 'OK'; },
  del:    async (key)        => { warn('del');    return 0; },
  exists: async (key)        => { warn('exists'); return 0; },
  incr:   async (key)        => { warn('incr');   return 0; },
  expire: async (key, ttl)   => { warn('expire'); return 0; },
  flushall: async ()         => { warn('flushall'); return 'OK'; },
};

export default redis;
