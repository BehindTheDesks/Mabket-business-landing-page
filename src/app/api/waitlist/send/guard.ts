/**
 * The business name goes into the welcome email, so links and anything long are kept out of it:
 * otherwise the form could send a stranger a message of our choosing from our domain.
 */
export function cleanName(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  const name = v
    .replace(/https?:\/\/\S*|www\.\S*/gi, '')
    .replace(/\S+\.(com|net|org|io|app|co|ng|xyz|info|biz|me|link|ly)\b\S*/gi, '')
    .replace(/[<>\r\n\t]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);
  return name || null;
}

const WINDOW_MS = 60 * 60 * 1000;
const LIMIT = 5;
const hits = new Map<string, number[]>();

/**
 * At most LIMIT sign-ups an hour from one IP.
 * shortcut: counts live in one server instance's memory, so they reset on deploy and aren't shared
 * between instances; add Turnstile (as on mabket-web-revamp's storefront) if scripted sign-ups appear.
 */
export function tooMany(ip: string, now = Date.now()): boolean {
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= LIMIT) return true;
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 10_000) {
    for (const [k, times] of hits) if (!times.some((t) => now - t < WINDOW_MS)) hits.delete(k);
  }
  return false;
}
