import type { SearchIndexEntry } from '../types/wiki';

export interface CrossLinkTarget {
  name: string;
  route: string;
  category: string;
}

export type TextSegment =
  | { kind: 'text'; text: string }
  | { kind: 'link'; text: string; route: string; category: string };

/** Words that are too generic/ambiguous to auto-link cleanly in prose. */
const BLOCKED_TERMS = new Set([
  'fists',
  'club',
  'whip',
  'spear',
  'dagger',
  'rapier',
  'scythe',
  'torch',
  'mace',
  'lance',
  'halberd',
  'pike',
  'greataxe',
  'greatsword',
  'longbow',
  'shortbow',
  'estoc',
  'buckler',
  'caestus',
  'claw',
  'partizan',
  'heal',
  'force',
  'home',
  'silence',
  'fireball',
  'fire orb',
  'fire surge',
  'fire whip',
  'iron flesh',
  'chameleon',
  'spook',
  'snap freeze',
  'repair',
  'ember',
  'prism stone',
  'homeward bone',
  'firebomb',
  'throwing knife',
  'dung pie',
  'alluring skull',
  'charcoal pine resin',
  'green blossom',
  'divine blessing',
  'estus flask',
  'ashen estus flask',
  'coiled sword',
  'darksign',
  'white sign soapstone',
  'red eye orb',
]);

/** Priority order when multiple categories share a name (e.g., boss vs area vs weapon). */
const CATEGORY_PRIORITY: Record<string, number> = {
  bosses: 10,
  npcs: 9,
  areas: 8,
  covenants: 7,
  weapons: 6,
  rings: 5,
  spells: 4,
  shields: 3,
  items: 2,
  armor: 1,
  'lore-mechanics': 0,
};

export interface LinkMatcher {
  regex: RegExp | null;
  lookup: Map<string, CrossLinkTarget>;
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function buildLinkMatcher(entries: SearchIndexEntry[]): LinkMatcher {
  const lookup = new Map<string, { target: CrossLinkTarget; priority: number }>();

  const register = (term: string, entry: SearchIndexEntry) => {
    const clean = term.trim();
    if (clean.length < 5) return;
    const lower = clean.toLowerCase();
    if (BLOCKED_TERMS.has(lower)) return;
    // Skip generic armor piece names (e.g., "Knight Helm") to avoid noisy linking
    if (entry.category === 'armor') return;
    if (entry.category === 'lore-mechanics') return;
    if (entry.linkable === false) return;

    const prio = CATEGORY_PRIORITY[entry.category] ?? 0;
    const existing = lookup.get(lower);
    if (!existing || prio > existing.priority) {
      lookup.set(lower, {
        target: { name: entry.name, route: entry.route, category: entry.category },
        priority: prio,
      });
    }
  };

  for (const entry of entries) {
    register(entry.name, entry);
    if (entry.aliases) {
      for (const alias of entry.aliases) {
        if (alias.length >= 6) register(alias, entry);
      }
    }
  }

  // Sort longest-first so "Slave Knight Gael" matches before "Gael", "Claymore" before shorter words
  const terms = [...lookup.keys()].sort((a, b) => b.length - a.length);
  if (terms.length === 0) {
    return { regex: null, lookup: new Map() };
  }

  const finalLookup = new Map<string, CrossLinkTarget>();
  for (const [k, v] of lookup.entries()) {
    finalLookup.set(k, v.target);
  }

  // Word-boundary matching that respects apostrophes and hyphens
  const pattern = `(?<![A-Za-z0-9'])(?:${terms.map(escapeRegex).join('|')})(?![A-Za-z0-9'])`;
  return {
    regex: new RegExp(pattern, 'gi'),
    lookup: finalLookup,
  };
}

/**
 * Tokenizes a single paragraph into plain text and safe cross-links.
 * - Never links to `currentRoute` (prevents self-links).
 * - Links each target route at most once per paragraph (prevents link spam).
 * - Respects `maxLinksPerParagraph` cap.
 */
export function tokenizeWithCrossLinks(
  text: string,
  matcher: LinkMatcher,
  currentRoute: string,
  maxLinksPerParagraph = 8,
): TextSegment[] {
  if (!text || !matcher.regex) {
    return [{ kind: 'text', text }];
  }

  const segments: TextSegment[] = [];
  const usedRoutes = new Set<string>();
  let lastIndex = 0;
  let linkCount = 0;

  matcher.regex.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = matcher.regex.exec(text)) !== null) {
    const matchedText = match[0];
    const start = match.index;
    const target = matcher.lookup.get(matchedText.toLowerCase());

    if (
      !target ||
      target.route === currentRoute ||
      usedRoutes.has(target.route) ||
      linkCount >= maxLinksPerParagraph
    ) {
      continue;
    }

    if (start > lastIndex) {
      segments.push({ kind: 'text', text: text.slice(lastIndex, start) });
    }

    segments.push({
      kind: 'link',
      text: matchedText,
      route: target.route,
      category: target.category,
    });

    usedRoutes.add(target.route);
    linkCount++;
    lastIndex = start + matchedText.length;
  }

  if (lastIndex < text.length) {
    segments.push({ kind: 'text', text: text.slice(lastIndex) });
  }

  return segments.length > 0 ? segments : [{ kind: 'text', text }];
}
