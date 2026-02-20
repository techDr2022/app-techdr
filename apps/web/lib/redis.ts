import Redis from "ioredis";

const REDIS_URL = process.env.REDIS_URL ?? "redis://localhost:6379";

const globalForRedis = globalThis as unknown as { redis: Redis | null };

export const redis =
  globalForRedis.redis ??
  new Redis(REDIS_URL, {
    maxRetriesPerRequest: 3,
    retryStrategy(times) {
      if (times > 3) return null;
      return Math.min(times * 100, 3000);
    },
  });

if (process.env.NODE_ENV !== "production") globalForRedis.redis = redis;

const LOCK_TTL_SECONDS = 300;

export function slotLockKey(doctorId: string, startISO: string): string {
  return `lock:${doctorId}:${startISO}`;
}

export async function acquireSlotLock(
  doctorId: string,
  startISO: string,
  userId: string
): Promise<boolean> {
  const key = slotLockKey(doctorId, startISO);
  const result = await redis.set(key, userId, "EX", LOCK_TTL_SECONDS, "NX");
  return result === "OK";
}

export async function getSlotLockHolder(
  doctorId: string,
  startISO: string
): Promise<string | null> {
  const key = slotLockKey(doctorId, startISO);
  return redis.get(key);
}

export async function releaseSlotLock(
  doctorId: string,
  startISO: string,
  userId: string
): Promise<boolean> {
  const key = slotLockKey(doctorId, startISO);
  const holder = await redis.get(key);
  if (holder !== userId) return false;
  await redis.del(key);
  return true;
}
