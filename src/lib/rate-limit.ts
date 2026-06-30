type RateLimitRecord = {
  count: number;
  resetTime: number;
};

const rateLimitMap = new Map<string, RateLimitRecord>();

export interface RateLimitOptions {
  limit: number;
  windowMs: number;
}

export function isRateLimited(key: string, options: RateLimitOptions): { limited: boolean; remaining: number; reset: number } {
  const now = Date.now();
  const record = rateLimitMap.get(key);

  if (!record) {
    rateLimitMap.set(key, {
      count: 1,
      resetTime: now + options.windowMs,
    });
    return {
      limited: false,
      remaining: options.limit - 1,
      reset: Math.ceil(options.windowMs / 1000),
    };
  }

  if (now > record.resetTime) {
    record.count = 1;
    record.resetTime = now + options.windowMs;
    return {
      limited: false,
      remaining: options.limit - 1,
      reset: Math.ceil(options.windowMs / 1000),
    };
  }

  record.count++;
  const remaining = Math.max(0, options.limit - record.count);
  const reset = Math.ceil((record.resetTime - now) / 1000);

  if (record.count > options.limit) {
    return {
      limited: true,
      remaining: 0,
      reset,
    };
  }

  return {
    limited: false,
    remaining,
    reset,
  };
}

// Clean up expired entries periodically to prevent memory leaks
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, record] of rateLimitMap.entries()) {
      if (now > record.resetTime) {
        rateLimitMap.delete(key);
      }
    }
  }, 5 * 60 * 1000); // Clean every 5 minutes
}
