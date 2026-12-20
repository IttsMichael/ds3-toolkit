import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export interface FetchOptions {
  cacheDir?: string;
  minDelayMs?: number;
  maxRetries?: number;
  timeoutMs?: number;
  forceRefresh?: boolean;
}

export interface FetchResult {
  url: string;
  ok: boolean;
  status: number;
  fromCache: boolean;
  body: string;
  blocked?: boolean;
  error?: string;
}

const DEFAULT_CACHE_DIR = path.resolve(process.cwd(), '.cache', 'http');
const USER_AGENT = 'DS3WikiCompendiumPipeline/1.0 (polite educational fan wiki; respectful rate limit)';

let lastRequestTime = 0;

function cacheKey(url: string): string {
  const hash = crypto.createHash('sha1').update(url).digest('hex').slice(0, 12);
  const safe = url
    .replace(/^https?:\/\//, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '_')
    .slice(0, 72);
  return `${safe}_${hash}.html`;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function cachedFetch(url: string, opts: FetchOptions = {}): Promise<FetchResult> {
  const cacheDir = opts.cacheDir ?? DEFAULT_CACHE_DIR;
  const minDelayMs = opts.minDelayMs ?? 350;
  const maxRetries = opts.maxRetries ?? 3;
  const timeoutMs = opts.timeoutMs ?? 15000;

  fs.mkdirSync(cacheDir, { recursive: true });
  const filePath = path.join(cacheDir, cacheKey(url));

  if (!opts.forceRefresh && fs.existsSync(filePath)) {
    return {
      url,
      ok: true,
      status: 200,
      fromCache: true,
      body: fs.readFileSync(filePath, 'utf8'),
    };
  }

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const now = Date.now();
    const wait = Math.max(0, minDelayMs - (now - lastRequestTime));
    if (wait > 0) await sleep(wait);
    lastRequestTime = Date.now();

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': USER_AGENT,
          Accept: 'text/html,application/json;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
        },
        signal: controller.signal,
      });
      clearTimeout(timer);

      const text = await res.text();

      // Detect anti-bot / Cloudflare challenge cleanly without trying to bypass it
      const looksBlocked =
        res.status === 403 ||
        res.status === 503 ||
        /just a moment|cf-browser-verification|captcha/i.test(text.slice(0, 1500));

      if (looksBlocked) {
        return {
          url,
          ok: false,
          status: res.status,
          fromCache: false,
          body: '',
          blocked: true,
          error: `Blocked or rate-limited (HTTP ${res.status})`,
        };
      }

      if (res.status === 429 || res.status >= 500) {
        const backoff = Math.min(8000, 750 * 2 ** (attempt - 1));
        if (attempt < maxRetries) {
          await sleep(backoff);
          continue;
        }
        return {
          url,
          ok: false,
          status: res.status,
          fromCache: false,
          body: '',
          error: `HTTP ${res.status} after ${attempt} attempts`,
        };
      }

      if (!res.ok) {
        return {
          url,
          ok: false,
          status: res.status,
          fromCache: false,
          body: '',
          error: `HTTP ${res.status}`,
        };
      }

      fs.writeFileSync(filePath, text, 'utf8');
      return {
        url,
        ok: true,
        status: res.status,
        fromCache: false,
        body: text,
      };
    } catch (err) {
      clearTimeout(timer);
      if (attempt < maxRetries) {
        await sleep(750 * 2 ** (attempt - 1));
        continue;
      }
      return {
        url,
        ok: false,
        status: 0,
        fromCache: false,
        body: '',
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }

  return {
    url,
    ok: false,
    status: 0,
    fromCache: false,
    body: '',
    error: 'Exhausted retries',
  };
}

export async function runWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  worker: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;

  async function next() {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await worker(items[idx], idx);
    }
  }

  const runners = Array.from({ length: Math.min(concurrency, items.length) }, () => next());
  await Promise.all(runners);
  return results;
}
