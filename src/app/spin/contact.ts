/** The anonymous browser ID spins are counted by: 'anon:' + a lowercase UUID. Matches the database's check. */
export const isPlayerId = (s: unknown): s is string =>
  typeof s === "string" && /^anon:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(s);
