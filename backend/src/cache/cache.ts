import redisClient from "../config/redis.config";
const inFlight = new Map<string, Promise<any>>();

export async function getCachedWithStampedeProtection<T>(
  key: string,
  fetchFn: () => Promise<T>,
  ttlSeconds = 300
): Promise<T> {
  const cached = await redisClient.get(key);
  if (cached) return JSON.parse(cached) as T;

  // Coalesce concurrent misses for the same key
  if (inFlight.has(key)) {
    return inFlight.get(key)!;
  }

  const fetchPromise = (async () => {
    try {
      const data = await fetchFn();
      const jitteredTtl = ttlSeconds + Math.floor(Math.random() * 60);
      await redisClient.setex(key, jitteredTtl, JSON.stringify(data));
      return data;
    } finally {
      inFlight.delete(key);
    }
  })();

  inFlight.set(key, fetchPromise);
  return fetchPromise;
}