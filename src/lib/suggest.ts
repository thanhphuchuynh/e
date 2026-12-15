// Kept items first, then the word list; case-insensitive prefix match, no repeats.
export function suggest(prefix: string, kept: string[], words: string[], limit = 8): string[] {
  const p = prefix.trim().toLowerCase();
  if (p.length < 2) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const w of [...kept, ...words]) {
    const k = w.toLowerCase();
    if (!k.startsWith(p) || seen.has(k)) continue;
    seen.add(k);
    out.push(w);
    if (out.length === limit) break;
  }
  return out;
}
