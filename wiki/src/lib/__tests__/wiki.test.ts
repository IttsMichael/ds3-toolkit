import { describe, it, expect } from 'vitest';
import { searchEntries } from '../search';
import { buildLinkMatcher, tokenizeWithCrossLinks } from '../crosslink';
import { parsePath } from '../router';
import type { SearchIndexEntry } from '../../types/wiki';

const SAMPLE_ENTRIES: SearchIndexEntry[] = [
  {
    id: 'weapon-claymore',
    slug: 'claymore',
    name: 'Claymore',
    category: 'weapons',
    route: '/weapons/claymore',
    dlc: 'base',
    subtitle: 'Greatsword · Standard · Stance',
    snippet: 'Versatile greatsword found on the High Wall of Lothric.',
  },
  {
    id: 'boss-slave-knight-gael',
    slug: 'slave-knight-gael',
    name: 'Slave Knight Gael',
    category: 'bosses',
    route: '/bosses/slave-knight-gael',
    dlc: 'trc',
    subtitle: 'Boss · The Ringed City',
    snippet: 'Final boss of The Ringed City.',
  },
  {
    id: 'area-high-wall-of-lothric',
    slug: 'high-wall-of-lothric',
    name: 'High Wall of Lothric',
    category: 'areas',
    route: '/areas/high-wall-of-lothric',
    dlc: 'base',
    subtitle: 'Lothric · 4 bonfires',
    snippet: 'Outer ramparts of Lothric Castle.',
  },
  {
    id: 'npc-siegward-of-catarina',
    slug: 'siegward-of-catarina',
    name: 'Siegward of Catarina',
    category: 'npcs',
    route: '/npcs/siegward-of-catarina',
    dlc: 'base',
    subtitle: 'Knight of Catarina',
    snippet: 'Jovial onion knight.',
    aliases: ['Siegward'],
  },
];

describe('SPA router', () => {
  it('parses home, category, detail, and 404 routes cleanly', () => {
    expect(parsePath('/')).toEqual({ page: 'home' });
    expect(parsePath('/weapons')).toEqual({ page: 'category', category: 'weapons' });
    expect(parsePath('/bosses/slave-knight-gael')).toEqual({
      page: 'detail',
      category: 'bosses',
      slug: 'slave-knight-gael',
    });
    expect(parsePath('/unknown/route')).toEqual({ page: 'not-found', path: '/unknown/route' });
  });
});

describe('Fuzzy search', () => {
  it('ranks exact and prefix matches highest and supports category filtering', () => {
    const res = searchEntries(SAMPLE_ENTRIES, 'claymore');
    expect(res[0]?.entry.slug).toBe('claymore');

    const fuzzy = searchEntries(SAMPLE_ENTRIES, 'gael');
    expect(fuzzy[0]?.entry.slug).toBe('slave-knight-gael');

    const alias = searchEntries(SAMPLE_ENTRIES, 'siegward', 'npcs');
    expect(alias).toHaveLength(1);
    expect(alias[0].entry.slug).toBe('siegward-of-catarina');
  });
});

describe('Auto cross-linker', () => {
  it('links mentioned entities while avoiding self-links and duplicate links per paragraph', () => {
    const matcher = buildLinkMatcher(SAMPLE_ENTRIES);
    const prose = 'Find the Claymore on the High Wall of Lothric. Another Claymore note for Slave Knight Gael.';
    const segs = tokenizeWithCrossLinks(prose, matcher, '/areas/high-wall-of-lothric');

    const links = segs.filter((s) => s.kind === 'link');
    // High Wall of Lothric is currentRoute -> must NOT self-link!
    expect(links.some((l) => l.kind === 'link' && l.route === '/areas/high-wall-of-lothric')).toBe(false);
    // Claymore appears twice -> must link only once per paragraph!
    expect(links.filter((l) => l.kind === 'link' && l.route === '/weapons/claymore')).toHaveLength(1);
    // Slave Knight Gael links cleanly!
    expect(links.some((l) => l.kind === 'link' && l.route === '/bosses/slave-knight-gael')).toBe(true);
  });
});
