import fs from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';
import { cachedFetch, runWithConcurrency } from './lib/http-cache';
import { cleanText, slugify } from './lib/slugify';

export interface ScrapedShieldRow {
  name: string;
  slug: string;
  shieldClass: 'Small Shield' | 'Standard Shield' | 'Greatshield';
  physical: number;
  magic: number;
  fire: number;
  lightning: number;
  dark: number;
  stability: number;
  weight: number;
  skill: string;
  location: string;
  requirements: { str: number; dex: number; int: number; fth: number };
}

export interface ScrapedSpellRow {
  name: string;
  slug: string;
  school: 'sorcery' | 'miracle' | 'pyromancy';
  effect: string;
  location: string;
}

export interface ScrapedBossRow {
  name: string;
  slug: string;
  location?: string;
  summons?: string;
  weakness?: string;
  resistance?: string;
  immunity?: string;
  parryable?: string;
  optional?: string;
}

export interface ScrapedFextralifeBundle {
  scrapedAt: string;
  blockedUrls: string[];
  failedUrls: { url: string; error: string }[];
  shields: Record<string, ScrapedShieldRow>;
  spells: Record<string, ScrapedSpellRow>;
  bosses: Record<string, ScrapedBossRow>;
}

const INDEX_PAGES: { key: string; url: string }[] = [
  { key: 'small-shields', url: 'https://darksouls3.wiki.fextralife.com/Small+Shields' },
  { key: 'standard-shields', url: 'https://darksouls3.wiki.fextralife.com/Standard+Shields' },
  { key: 'greatshields', url: 'https://darksouls3.wiki.fextralife.com/Greatshields' },
  { key: 'sorceries', url: 'https://darksouls3.wiki.fextralife.com/Sorceries' },
  { key: 'miracles', url: 'https://darksouls3.wiki.fextralife.com/Miracles' },
  { key: 'pyromancies', url: 'https://darksouls3.wiki.fextralife.com/Pyromancies' },
  { key: 'bosses', url: 'https://darksouls3.wiki.fextralife.com/Bosses' },
];

function secondNumber(text: string): number {
  const parts = text.match(/-?\d+(\.\d+)?/g);
  if (!parts || parts.length === 0) return 0;
  return Number(parts.length >= 2 ? parts[1] : parts[0]);
}

function firstNumber(text: string): number {
  const m = text.match(/\d+(\.\d+)?/);
  return m ? Number(m[0]) : 0;
}

function extractSkill(raw: string, fallback: string): string {
  const cleaned = raw.replace(/^[\s\-()/A-Za-z]*\)\s*/, '').trim();
  const known = [
    'Weapon Skill',
    'Spell Parry',
    'Shield Bash',
    'Shield Strike',
    'Moaning',
    'Stone Flesh',
    'Flame Breath',
    'Lockout',
    'Havel',
    'Parry',
    'Bash',
  ];
  for (const k of known) {
    if (raw.toLowerCase().includes(k.toLowerCase())) {
      return k === 'Bash' ? 'Shield Bash' : k;
    }
  }
  return cleaned.length > 2 && cleaned.length < 36 ? cleaned : fallback;
}

function parseShieldTable(
  html: string,
  shieldClass: 'Small Shield' | 'Standard Shield' | 'Greatshield',
  out: Record<string, ScrapedShieldRow>,
) {
  const $ = cheerio.load(html);
  $('table.wikitable tr').each((_, tr) => {
    const cells = $(tr).find('td');
    if (cells.length < 12) return;

    const nameRaw = cleanText($(cells[0]).find('a').first().text() || $(cells[0]).text());
    if (!nameRaw || nameRaw.length < 3) return;
    const slug = slugify(nameRaw);

    const texts = cells.toArray().map((c) => cleanText($(c).text()));
    const physical = secondNumber(texts[1]);
    const magic = secondNumber(texts[2]);
    const fire = secondNumber(texts[3]);
    const lightning = secondNumber(texts[4]);
    const dark = secondNumber(texts[5]);
    const stability = secondNumber(texts[6]);

    const req = {
      str: firstNumber(texts[8]),
      dex: firstNumber(texts[9]),
      int: firstNumber(texts[10]),
      fth: firstNumber(texts[11]),
    };

    const weight = texts[12] ? secondNumber(texts[12]) : 0;
    const defaultSkill = shieldClass === 'Greatshield' ? 'Shield Bash' : 'Parry';
    const skill = texts[13] ? extractSkill(texts[13], defaultSkill) : defaultSkill;
    const location = texts[14] ? cleanText(texts[14]) : '';

    out[slug] = {
      name: nameRaw,
      slug,
      shieldClass,
      physical,
      magic,
      fire,
      lightning,
      dark,
      stability,
      weight,
      skill,
      location,
      requirements: req,
    };
  });
}

function parseSpellTable(
  html: string,
  school: 'sorcery' | 'miracle' | 'pyromancy',
  out: Record<string, ScrapedSpellRow>,
) {
  const $ = cheerio.load(html);
  const tables = $('table.wikitable');
  // The main sortable spell table is table index 1 (table 0 is Scrolls/Tomes)
  tables.each((_, tbl) => {
    const headers = $(tbl)
      .find('tr')
      .first()
      .find('th,td')
      .map((__, c) => cleanText($(c).text()).toLowerCase())
      .get();

    const isSpellTable =
      headers.some((h) => h.includes('description')) ||
      headers.some((h) => h.includes('acquired'));
    if (!isSpellTable) return;

    const hasIconCol = headers[0] === 'icon' || headers[0] === '';
    const nameCol = hasIconCol ? 1 : 0;
    const descCol = hasIconCol ? 2 : 1;

    $(tbl)
      .find('tr')
      .slice(1)
      .each((__, tr) => {
        const cells = $(tr).find('td');
        if (cells.length < 4) return;
        const nameRaw = cleanText(
          $(cells[nameCol]).find('a').first().text() || $(cells[nameCol]).text(),
        );
        if (!nameRaw || nameRaw.length < 3) return;
        const slug = slugify(nameRaw);
        const effect = cleanText($(cells[descCol]).text());
        const location = cleanText($(cells[cells.length - 1]).text());

        if (!out[slug]) {
          out[slug] = {
            name: nameRaw,
            slug,
            school,
            effect,
            location,
          };
        }
      });
  });
}

function parseBossTable(html: string, out: Record<string, ScrapedBossRow>) {
  const $ = cheerio.load(html);
  $('table.wikitable').each((_, tbl) => {
    $(tbl)
      .find('tr')
      .slice(1)
      .each((__, tr) => {
        const cells = $(tr).find('td');
        if (cells.length < 6) return;
        const nameRaw = cleanText($(cells[0]).find('a').first().text() || $(cells[0]).text());
        if (!nameRaw || nameRaw.length < 3) return;
        const slug = slugify(nameRaw);
        out[slug] = {
          name: nameRaw,
          slug,
          location: cleanText($(cells[1]).text()),
          summons: cleanText($(cells[2]).text()),
          weakness: cleanText($(cells[3]).text()),
          resistance: cleanText($(cells[4]).text()),
          immunity: cleanText($(cells[5]).text()),
          parryable: cells[6] ? cleanText($(cells[6]).text()) : undefined,
          optional: cells[7] ? cleanText($(cells[7]).text()) : undefined,
        };
      });
  });
}

async function main() {
  const forceRefresh = process.argv.includes('--refresh');
  const outDir = path.resolve(process.cwd(), '.cache');
  fs.mkdirSync(outDir, { recursive: true });

  console.log(
    `[scrape] Fetching ${INDEX_PAGES.length} Fextralife index pages (concurrency=3, delay=350ms, force=${forceRefresh})...`,
  );

  const bundle: ScrapedFextralifeBundle = {
    scrapedAt: new Date().toISOString(),
    blockedUrls: [],
    failedUrls: [],
    shields: {},
    spells: {},
    bosses: {},
  };

  const results = await runWithConcurrency(INDEX_PAGES, 3, async (page, idx) => {
    const res = await cachedFetch(page.url, { forceRefresh, minDelayMs: 350 });
    console.log(
      `  [${idx + 1}/${INDEX_PAGES.length}] ${page.key.padEnd(18)} -> ${
        res.ok ? (res.fromCache ? 'CACHE' : `HTTP ${res.status}`) : `FAIL (${res.error})`
      }`,
    );
    return { page, res };
  });

  for (const { page, res } of results) {
    if (!res.ok) {
      if (res.blocked) bundle.blockedUrls.push(page.url);
      else bundle.failedUrls.push({ url: page.url, error: res.error ?? 'Unknown' });
      continue;
    }

    if (page.key === 'small-shields') parseShieldTable(res.body, 'Small Shield', bundle.shields);
    else if (page.key === 'standard-shields') parseShieldTable(res.body, 'Standard Shield', bundle.shields);
    else if (page.key === 'greatshields') parseShieldTable(res.body, 'Greatshield', bundle.shields);
    else if (page.key === 'sorceries') parseSpellTable(res.body, 'sorcery', bundle.spells);
    else if (page.key === 'miracles') parseSpellTable(res.body, 'miracle', bundle.spells);
    else if (page.key === 'pyromancies') parseSpellTable(res.body, 'pyromancy', bundle.spells);
    else if (page.key === 'bosses') parseBossTable(res.body, bundle.bosses);
  }

  const outPath = path.join(outDir, 'parsed-fextralife.json');
  fs.writeFileSync(outPath, JSON.stringify(bundle, null, 2), 'utf8');

  console.log(
    `[scrape] Done! Parsed shields=${Object.keys(bundle.shields).length}, spells=${Object.keys(bundle.spells).length}, bosses=${Object.keys(bundle.bosses).length}, blocked=${bundle.blockedUrls.length}, failed=${bundle.failedUrls.length}`,
  );
}

main().catch((err) => {
  console.error('[scrape] Fatal error:', err);
  process.exit(1);
});
