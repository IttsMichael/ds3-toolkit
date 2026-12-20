import fs from 'node:fs';
import path from 'node:path';
import type {
  AreaEntry,
  ArmorEntry,
  BossEntry,
  CategoryKey,
  CovenantEntry,
  ItemEntry,
  LoreMechanicsEntry,
  NpcEntry,
  RingEntry,
  SearchIndexPayload,
  ShieldEntry,
  SpellEntry,
  WeaponEntry,
} from '../src/types/wiki';

const DATA_DIR = path.resolve(process.cwd(), 'public', 'data');
const VALID_DLC = new Set(['base', 'aoa', 'trc']);

const CHUNKS: CategoryKey[] = [
  'areas',
  'bosses',
  'weapons',
  'shields',
  'armor',
  'items',
  'rings',
  'spells',
  'covenants',
  'npcs',
  'lore-mechanics',
];

function readJson<T>(name: string): T {
  const full = path.join(DATA_DIR, name);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing required data file: ${full}`);
  }
  return JSON.parse(fs.readFileSync(full, 'utf8')) as T;
}

function main() {
  const errors: string[] = [];
  const warnings: string[] = [];

  const allRoutes = new Set<string>();
  const slugSets = new Map<CategoryKey, Set<string>>();
  const globalIds = new Set<string>();
  const loaded = new Map<CategoryKey, unknown[]>();

  for (const key of CHUNKS) {
    const arr = readJson<{ id: string; slug: string; name: string; dlc: string }[]>(`${key}.json`);
    if (!Array.isArray(arr) || arr.length === 0) {
      errors.push(`${key}.json must be a non-empty array`);
      continue;
    }

    loaded.set(key, arr);
    const localSlugs = new Set<string>();
    slugSets.set(key, localSlugs);
    const routePrefix = key === 'lore-mechanics' ? 'lore' : key;

    for (const item of arr) {
      if (!item.id || !item.slug || !item.name) {
        errors.push(`${key}.json contains entry missing id/slug/name: ${JSON.stringify(item).slice(0, 100)}`);
      }
      if (!VALID_DLC.has(item.dlc)) {
        errors.push(`${key}:${item.slug} has invalid dlc "${item.dlc}"`);
      }
      if (localSlugs.has(item.slug)) {
        errors.push(`Duplicate slug "${item.slug}" in ${key}.json`);
      }
      localSlugs.add(item.slug);

      if (globalIds.has(item.id)) {
        errors.push(`Duplicate global ID "${item.id}"`);
      }
      globalIds.add(item.id);

      allRoutes.add(`/${routePrefix}/${item.slug}`);
    }
  }

  // Cross-reference validation
  const areas = (loaded.get('areas') ?? []) as AreaEntry[];
  const bosses = (loaded.get('bosses') ?? []) as BossEntry[];
  const weapons = (loaded.get('weapons') ?? []) as WeaponEntry[];
  const shields = (loaded.get('shields') ?? []) as ShieldEntry[];
  const armor = (loaded.get('armor') ?? []) as ArmorEntry[];
  const items = (loaded.get('items') ?? []) as ItemEntry[];
  const rings = (loaded.get('rings') ?? []) as RingEntry[];
  const spells = (loaded.get('spells') ?? []) as SpellEntry[];
  const covenants = (loaded.get('covenants') ?? []) as CovenantEntry[];
  const npcs = (loaded.get('npcs') ?? []) as NpcEntry[];
  const lore = (loaded.get('lore-mechanics') ?? []) as LoreMechanicsEntry[];

  const areaSlugs = slugSets.get('areas')!;
  const bossSlugs = slugSets.get('bosses')!;
  const npcSlugs = slugSets.get('npcs')!;

  for (const a of areas) {
    if (a.bonfires.length === 0) errors.push(`Area ${a.slug} has no bonfires`);
    if (a.walkthrough.length === 0) errors.push(`Area ${a.slug} has no walkthrough steps`);
    for (const c of a.connections) {
      if (!areaSlugs.has(c.targetSlug)) {
        errors.push(`Area ${a.slug} references missing connected area "${c.targetSlug}"`);
      }
    }
    for (const bSlug of a.bosses) {
      if (!bossSlugs.has(bSlug)) {
        errors.push(`Area ${a.slug} references missing boss "${bSlug}"`);
      }
    }
    for (const nSlug of a.npcEncounters) {
      if (!npcSlugs.has(nSlug)) {
        warnings.push(`Area ${a.slug} lists NPC "${nSlug}" without a dedicated NPC detail page`);
      }
    }
  }

  for (const b of bosses) {
    if (!areaSlugs.has(b.areaSlug)) {
      errors.push(`Boss ${b.slug} references missing area "${b.areaSlug}"`);
    }
    if (b.phases.length === 0) errors.push(`Boss ${b.slug} has no phase breakdown`);
    for (const s of b.summons) {
      if (s.npcSlug && !npcSlugs.has(s.npcSlug)) {
        errors.push(`Boss ${b.slug} summon references missing NPC "${s.npcSlug}"`);
      }
    }
  }

  for (const w of weapons) {
    if (w.infusions.length === 0 || w.infusions[0].rows.length === 0) {
      errors.push(`Weapon ${w.slug} missing upgrade rows`);
    }
  }

  for (const sh of shields) {
    if (sh.stabilityMax < sh.stabilityBase) {
      errors.push(`Shield ${sh.slug} has stabilityMax < stabilityBase`);
    }
  }

  for (const r of rings) {
    if (r.versions.length === 0) errors.push(`Ring ${r.slug} has no versions`);
  }

  for (const sp of spells) {
    if (!['sorcery', 'miracle', 'pyromancy'].includes(sp.school)) {
      errors.push(`Spell ${sp.slug} has invalid school "${sp.school}"`);
    }
  }

  for (const cov of covenants) {
    if (cov.leaderSlug && !npcSlugs.has(cov.leaderSlug)) {
      errors.push(`Covenant ${cov.slug} references missing leader NPC "${cov.leaderSlug}"`);
    }
    for (const rw of cov.rewards) {
      if (rw.rewardRoute && !allRoutes.has(rw.rewardRoute)) {
        errors.push(`Covenant ${cov.slug} reward references broken route "${rw.rewardRoute}"`);
      }
    }
  }

  for (const n of npcs) {
    if (n.startingAreaSlug && !areaSlugs.has(n.startingAreaSlug)) {
      errors.push(`NPC ${n.slug} references missing starting area "${n.startingAreaSlug}"`);
    }
    const stepIds = new Set(n.questSteps.map((s) => s.id));
    for (const s of n.questSteps) {
      if (s.locationSlug && !areaSlugs.has(s.locationSlug)) {
        errors.push(`NPC ${n.slug} step ${s.id} references missing area "${s.locationSlug}"`);
      }
      for (const dep of s.dependsOn ?? []) {
        if (!stepIds.has(dep)) {
          errors.push(`NPC ${n.slug} step ${s.id} depends on missing step "${dep}"`);
        }
      }
    }
  }

  for (const l of lore) {
    if (l.sections.length === 0) errors.push(`Lore/Mechanics ${l.slug} has no sections`);
  }

  // Validate search-index.json
  const searchIndex = readJson<SearchIndexPayload>('search-index.json');
  for (const e of searchIndex.entries) {
    if (!allRoutes.has(e.route)) {
      errors.push(`search-index.json entry "${e.id}" points to broken route "${e.route}"`);
    }
  }

  console.log('\n=== DS3 Wiki Data Validation Summary ===');
  console.log(`Areas:          ${areas.length} (Base + AoA + TRC)`);
  console.log(`Bosses/Enemies: ${bosses.length} (${bosses.filter((b) => b.kind === 'boss').length} bosses + ${bosses.filter((b) => b.kind !== 'boss').length} mini-bosses/enemies)`);
  console.log(`Weapons:        ${weapons.length}`);
  console.log(`Shields:        ${shields.length}`);
  console.log(`Armor Pieces:   ${armor.length}`);
  console.log(`Items/Ammo:     ${items.length}`);
  console.log(`Rings:          ${rings.length} families (${rings.reduce((s, r) => s + r.versions.length, 0)} versions)`);
  console.log(`Spells:         ${spells.length}`);
  console.log(`Covenants:      ${covenants.length}`);
  console.log(`NPCs:           ${npcs.length}`);
  console.log(`Lore/Mechanics: ${lore.length}`);
  console.log(`Search Index:   ${searchIndex.entries.length} total searchable entries`);
  console.log(`Warnings:       ${warnings.length}`);
  console.log(`Errors:         ${errors.length}`);

  if (warnings.length > 0) {
    console.log('\nWarnings:');
    for (const w of warnings) console.log('  [WARN]', w);
  }

  if (errors.length > 0) {
    console.error('\nValidation FAILED:');
    for (const e of errors) console.error('  [ERR]', e);
    process.exit(1);
  }

  console.log('\nAll JSON schemas, IDs, and internal cross-links validated cleanly!');
}

main();
