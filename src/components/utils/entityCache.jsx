/* Entity list caching with 429-aware retry and in-flight de-duplication */
const cache = new Map(); // cacheKey -> {expiresAt:number, data:any}
const inflight = new Map(); // cacheKey -> Promise

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function callWithRetry(fn, { maxRetries = 3, baseDelayMs = 500 } = {}) {
  let attempt = 0;
  let delay = baseDelayMs;
  while (true) {
    try {
      return await fn();
    } catch (err) {
      const status = err?.response?.status;
      if (status === 429 && attempt < maxRetries) {
        await sleep(delay);
        delay = Math.min(delay * 2, 4000);
        attempt += 1;
        continue;
      }
      throw err;
    }
  }
}

/**
 * cachedList(entitySdk, cacheKey, sort?, limit?, options?)
 * - entitySdk: imported SDK (e.g., Exercise)
 * - cacheKey: string key to cache by (include params)
 * - sort, limit: passed through to .list()
 * - options: { ttlMs, maxRetries, baseDelayMs }
 */
export async function cachedList(
  entitySdk,
  cacheKey,
  sort = undefined,
  limit = undefined,
  { ttlMs = 30000, maxRetries = 3, baseDelayMs = 500 } = {}
) {
  const now = Date.now();
  const entry = cache.get(cacheKey);
  if (entry && entry.expiresAt > now) {
    return entry.data;
  }

  if (inflight.has(cacheKey)) {
    return inflight.get(cacheKey);
  }

  const promise = callWithRetry(
    async () => {
      const data =
        sort === undefined && limit === undefined
          ? await entitySdk.list()
          : await entitySdk.list(sort, limit);
      cache.set(cacheKey, { data, expiresAt: now + ttlMs });
      return data;
    },
    { maxRetries, baseDelayMs }
  ).finally(() => {
    inflight.delete(cacheKey);
  });

  inflight.set(cacheKey, promise);
  return promise;
}