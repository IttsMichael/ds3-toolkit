import type { CategoryKey, SearchIndexEntry } from '../types/wiki';

export interface SearchResult {
  entry: SearchIndexEntry;
  score: number;
}

function normalize(text: string): string {
  return text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
}

/**
 * Lightweight fuzzy subsequence score (0 if no match, higher is tighter/earlier).
 */
function subsequenceScore(query: string, target: string): number {
  let qi = 0;
  let score = 0;
  let streak = 0;
  for (let ti = 0; ti < target.length && qi < query.length; ti++) {
    if (target[ti] === query[qi]) {
      qi++;
      streak++;
      const boundary = ti === 0 || target[ti - 1] === ' ' || target[ti - 1] === '-' || target[ti - 1] === "'";
      score += 4 + streak * 3 + (boundary ? 8 : 0);
    } else {
      streak = 0;
    }
  }
  return qi === query.length ? score : 0;
}

function scoreEntry(entry: SearchIndexEntry, rawQuery: string, tokens: string[]): number {
  const name = normalize(entry.name);
  const subtitle = normalize(entry.subtitle);
  const snippet = normalize(entry.snippet);
  const aliases = (entry.aliases ?? []).map(normalize);

  if (name === rawQuery) return 1000;
  if (name.startsWith(rawQuery)) return 800 - (name.length - rawQuery.length);
  if (aliases.some((a) => a === rawQuery)) return 760;

  let score = 0;

  if (name.includes(rawQuery)) {
    const idx = name.indexOf(rawQuery);
    score += 550 - idx * 2;
  }

  // Multi-word AND matching across name, aliases, subtitle, snippet
  let allTokensMatch = true;
  let tokenBonus = 0;
  for (const tok of tokens) {
    if (name.includes(tok)) {
      tokenBonus += 120;
    } else if (aliases.some((a) => a.includes(tok))) {
      tokenBonus += 95;
    } else if (subtitle.includes(tok)) {
      tokenBonus += 55;
    } else if (snippet.includes(tok)) {
      tokenBonus += 25;
    } else {
      const sub = subsequenceScore(tok, name);
      if (sub > 0) {
        tokenBonus += Math.min(80, sub);
      } else {
        allTokensMatch = false;
        break;
      }
    }
  }

  if (allTokensMatch) {
    score += tokenBonus;
  }

  if (score === 0 && tokens.length === 1) {
    const fuzzy = subsequenceScore(rawQuery, name);
    if (fuzzy >= rawQuery.length * 6) {
      score = fuzzy;
    }
  }

  return score;
}

export function searchEntries(
  entries: SearchIndexEntry[],
  query: string,
  categoryFilter: CategoryKey | 'all' = 'all',
  limit = 40,
): SearchResult[] {
  const trimmed = normalize(query.trim());
  const pool = categoryFilter === 'all' ? entries : entries.filter((e) => e.category === categoryFilter);

  if (!trimmed) {
    return pool.slice(0, limit).map((entry) => ({ entry, score: 0 }));
  }

  const tokens = trimmed.split(/\s+/).filter(Boolean);
  const scored: SearchResult[] = [];

  for (const entry of pool) {
    const score = scoreEntry(entry, trimmed, tokens);
    if (score > 0) {
      scored.push({ entry, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.entry.name.localeCompare(b.entry.name));
  return scored.slice(0, limit);
}
