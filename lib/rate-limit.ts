type RateLimiterOptions = {
  limit: number;
  windowMs: number;
  now?: () => number;
};

type RateLimitEntry = {
  count: number;
  expiresAt: number;
};

export function createRateLimiter({
  limit,
  windowMs,
  now = Date.now,
}: RateLimiterOptions) {
  const entries = new Map<string, RateLimitEntry>();

  function consume(key: string) {
    const currentTime = now();
    const existing = entries.get(key);
    const entry =
      !existing || existing.expiresAt <= currentTime
        ? { count: 0, expiresAt: currentTime + windowMs }
        : existing;

    entry.count += 1;
    entries.set(key, entry);

    return {
      allowed: entry.count <= limit,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.expiresAt - currentTime) / 1000)),
    };
  }

  function reset(key: string) {
    entries.delete(key);
  }

  // shortcut: In-memory limits are per process. Use a shared store for multi-instance deployment.
  return { consume, reset };
}

export function getClientIdentifier(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwardedFor || request.headers.get("x-real-ip") || "local";
}
