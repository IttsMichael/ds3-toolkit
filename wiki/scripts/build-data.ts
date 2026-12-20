import fs from 'node:fs';
import path from 'node:path';
import type {
  AreaEntry,
  ArmorEntry,
  BossEntry,
  CategoryKey,
  CovenantEntry,
  DamageAffinity,
  DamageType,
  DlcTag,
  ItemEntry,
  LoreMechanicsEntry,
  NpcEntry,
  PhysSubType,
  RingEntry,
  RingVersion,
  ScalingStat,
  SearchIndexEntry,
  SearchIndexPayload,
  ShieldEntry,
  SpellEntry,
  UpgradeRow,
  WeaponEntry,
  WeaponInfusionTable,
} from '../src/types/wiki';
import {
  computeScalingGrade,
  floorDisplay,
  loadToolkitJson,
  type ToolkitAmmo,
  type ToolkitArmor,
  type ToolkitBuffNote,
  type ToolkitEnemy,
  type ToolkitItem,
  type ToolkitReinforce,
  type ToolkitRingInfo,
  type ToolkitRingNote,
  type ToolkitShield,
  type ToolkitSpell,
  type ToolkitWeapon,
  type ToolkitWeaponBuff,
  type ToolkitWeaponNote,
} from './lib/toolkit-loader';
import { cleanText, slugify } from './lib/slugify';
import type { ScrapedFextralifeBundle } from './scrape-fextralife';
import { AREAS_DATA } from './curated/areas';
import { BOSSES_SEED } from './curated/bosses';
import { CURATED_ITEMS } from './curated/items';
import { NPCS_DATA } from './curated/npcs';
import { COVENANTS_DATA, LORE_MECHANICS_DATA } from './curated/covenants-and-lore';
import {
  detectArmorDlc,
  detectRingDlc,
  detectShieldDlc,
  detectSpellDlc,
  detectWeaponDlc,
} from './curated/dlc-tags';

const PHYS_LABELS: Record<0 | 1 | 2 | 3, PhysSubType> = {
  0: 'Standard',
  1: 'Slash',
  2: 'Strike',
  3: 'Thrust',
};

const INFUSION_PRIORITY = [
  'Normal',
  'Heavy',
  'Sharp',
  'Refined',
  'Raw',
  'Crystal',
  'Simple',
  'Fire',
  'Chaos',
  'Lightning',
  'Blessed',
  'Deep',
  'Dark',
  'Blood',
  'Poison',
  'Hollow',
];

const DAMAGE_KEYS: DamageType[] = ['physical', 'magic', 'fire', 'lightning', 'dark'];
const SCALING_KEYS: ScalingStat[] = ['str', 'dex', 'int', 'fth', 'lck'];

function loadScrapedBundle(): ScrapedFextralifeBundle | null {
  const p = path.resolve(process.cwd(), '.cache', 'parsed-fextralife.json');
  if (!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p, 'utf8')) as ScrapedFextralifeBundle;
}

/* ==================== WEAPONS ==================== */
function buildWeapons(): WeaponEntry[] {
  const rawWeapons = loadToolkitJson<ToolkitWeapon[]>('weapons.json');
  const notes = loadToolkitJson<Record<string, ToolkitWeaponNote>>('weaponNotes.json');
  const reinforce = loadToolkitJson<Record<string, ToolkitReinforce>>('reinforceParamWeapon.json');

  const out: WeaponEntry[] = [];

  for (const w of rawWeapons) {
    if (w.maxUpgrade !== 5 && w.maxUpgrade !== 10) continue; // skip bare Fists (maxUpgrade 0)
    const note = notes[String(w.id)];
    const infusionNames = Object.keys(w.infusions).sort((a, b) => {
      const ia = INFUSION_PRIORITY.indexOf(a);
      const ib = INFUSION_PRIORITY.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });

    const infusions: WeaponInfusionTable[] = [];

    for (const infName of infusionNames) {
      const inf = w.infusions[infName];
      const rows: UpgradeRow[] = [];

      for (let lvl = 0; lvl <= w.maxUpgrade; lvl++) {
        const rf = reinforce[String(inf.reinforceId + lvl)];
        if (!rf) continue;

        const damage: Record<DamageType, number> = {
          physical: floorDisplay(inf.baseDamage.physical * rf.atkRates.physical),
          magic: floorDisplay(inf.baseDamage.magic * rf.atkRates.magic),
          fire: floorDisplay(inf.baseDamage.fire * rf.atkRates.fire),
          lightning: floorDisplay(inf.baseDamage.lightning * rf.atkRates.lightning),
          dark: floorDisplay(inf.baseDamage.dark * rf.atkRates.dark),
        };

        const scaling = {
          str: computeScalingGrade(inf.scaling.str, rf.scalingRates.str),
          dex: computeScalingGrade(inf.scaling.dex, rf.scalingRates.dex),
          int: computeScalingGrade(inf.scaling.int, rf.scalingRates.int),
          fth: computeScalingGrade(inf.scaling.fth, rf.scalingRates.fth),
          lck: computeScalingGrade(inf.scaling.lck, rf.scalingRates.lck),
        };

        const st = inf.statusByLevel?.[lvl];
        const hasSt = st && (st.bleed || st.poison || st.frost);

        rows.push({
          level: lvl,
          damage,
          scaling,
          ...(hasSt ? { status: st } : {}),
        });
      }

      infusions.push({
        infusion: infName,
        buffable: inf.buffable,
        rows,
      });
    }

    const normalTable = infusions.find((t) => t.infusion === 'Normal') ?? infusions[0];
    const baseRow = normalTable.rows[0];
    const maxRow = normalTable.rows[normalTable.rows.length - 1];

    let upgradeMaterial: WeaponEntry['upgradeMaterial'] = 'Titanite';
    if (w.maxUpgrade === 5) {
      const upgHint = (note?.upgrade ?? '').toLowerCase();
      upgradeMaterial = upgHint.includes('scale') ? 'Titanite Scale' : 'Twinkling Titanite';
    }

    out.push({
      id: `weapon-${w.slug}`,
      slug: w.slug,
      name: w.name,
      dlc: detectWeaponDlc(w.slug),
      weaponType: w.weaponType,
      physType: PHYS_LABELS[w.physType],
      weight: w.weight,
      maxUpgrade: w.maxUpgrade,
      upgradeMaterial,
      infusable: infusions.length > 1,
      buffable: w.buffable,
      paired: w.paired,
      casts: w.casts,
      requirements: w.requirements,
      baseDamage: baseRow.damage,
      maxBaseDamage: maxRow.damage,
      maxScaling: maxRow.scaling,
      ...(baseRow.status ? { statusBase: baseRow.status } : {}),
      weaponArt: note?.skill ? cleanText(note.skill) : 'Weapon Skill',
      weaponArtEffect: note?.skillEffect ? cleanText(note.skillEffect) : undefined,
      summary: note?.summary
        ? cleanText(note.summary)
        : `A ${w.weaponType.toLowerCase()} dealing ${PHYS_LABELS[w.physType].toLowerCase()} damage.`,
      location: note?.location
        ? cleanText(note.location)
        : 'Found across Lothric or dropped by enemies.',
      infusions,
    });
  }

  return out.sort((a, b) => a.name.localeCompare(b.name));
}

/* ==================== SHIELDS ==================== */
function buildShields(scraped: ScrapedFextralifeBundle | null): ShieldEntry[] {
  const toolkitShields = loadToolkitJson<ToolkitShield[]>('shields.json');
  const seen = new Set<string>();
  const out: ShieldEntry[] = [];

  for (const s of toolkitShields) {
    const slug = slugify(s.name);
    if (seen.has(slug)) continue;
    seen.add(slug);

    const web = scraped?.shields[slug];
    const shieldClass =
      web?.shieldClass ??
      (s.name.toLowerCase().includes('greatshield') || s.name.toLowerCase().includes('door')
        ? 'Greatshield'
        : s.name.toLowerCase().includes('buckler') ||
            s.name.toLowerCase().includes('target') ||
            s.name.toLowerCase().includes('small') ||
            s.name.toLowerCase().includes('caestus')
          ? 'Small Shield'
          : 'Standard Shield');

    const isUnique =
      s.name.includes('Black Knight') ||
      s.name.includes('Silver Knight') ||
      s.name.includes('Havel') ||
      s.name.includes('Dragonslayer') ||
      s.name.includes('Wolf Knight') ||
      s.name.includes('Yhorm') ||
      s.name.includes('Moaning') ||
      s.name.includes('Dragonhead') ||
      s.name.includes('Shield of Want') ||
      s.name.includes('Ethereal Oak') ||
      s.name.includes('Spirit Tree') ||
      s.name.includes('Crest Shield');

    const maxUpgrade: 5 | 10 = isUnique ? 5 : 10;
    const stabilityBase = web?.stability && web.stability > 0 ? web.stability : shieldClass === 'Greatshield' ? 68 : shieldClass === 'Standard Shield' ? 52 : 40;
    const stabilityMax = Math.min(86, stabilityBase + (shieldClass === 'Greatshield' ? 10 : 8));

    out.push({
      id: `shield-${slug}`,
      slug,
      name: s.name,
      dlc: detectShieldDlc(slug),
      shieldClass,
      weight: web?.weight && web.weight > 0 ? web.weight : shieldClass === 'Greatshield' ? 14.0 : shieldClass === 'Standard Shield' ? 4.5 : 2.0,
      maxUpgrade,
      upgradeMaterial: isUnique ? 'Twinkling Titanite' : 'Titanite',
      infusable: !isUnique,
      requirements: web?.requirements ?? { str: shieldClass === 'Greatshield' ? 30 : 10, dex: 0, int: 0, fth: 0 },
      guardAbsorption: {
        physical: web?.physical ?? 100,
        magic: web?.magic ?? 45,
        fire: web?.fire ?? 50,
        lightning: web?.lightning ?? 40,
        dark: web?.dark ?? 45,
      },
      stabilityBase,
      stabilityMax,
      weaponArt: web?.skill ?? (shieldClass === 'Greatshield' ? 'Shield Bash' : 'Parry'),
      summary: `${shieldClass} featuring ${web?.physical ?? 100}% physical guard absorption, ${stabilityBase}→${stabilityMax} stability, and the ${web?.skill ?? 'Parry'} skill.`,
      location: web?.location && web.location.length > 4
        ? cleanText(web.location)
        : 'Found as treasure or dropped by enemies in Lothric.',
    });
  }

  return out.sort((a, b) => a.name.localeCompare(b.name));
}

/* ==================== ARMOR ==================== */
const SPECIAL_ARMOR_EFFECTS: Record<string, string> = {
  'crown-of-dusk': '+10% Magic damage dealt (sorceries), −30% Magic absorption.',
  'symbol-of-avarice': '+100 Item Discovery, +50% Souls gained, drains 10 HP/sec.',
  'blindfold-mask': '+10% Dark damage dealt (spells), −30% Dark absorption.',
  'armor-of-thorns': 'Rolling into enemies deals minor physical damage and interrupts.',
  'helm-of-thorns': 'Rolling into enemies deals minor physical damage.',
  'gauntlets-of-thorns': 'Rolling into enemies deals minor physical damage.',
  'leggings-of-thorns': 'Rolling into enemies deals minor physical damage.',
};

function inferArmorSetName(name: string): string {
  const stripped = name
    .replace(
      /\s+(Helm|Helmet|Hood|Hat|Mask|Crown|Headpiece|Visor|Cap|Cowl|Armor|Garb|Robe|Robes|Tunic|Coat|Shirt|Dress|Chestpiece|Mail|Vest|Gauntlets|Gloves|Manchettes|Wraps|Bracelets|Bracers|Leggings|Trousers|Skirt|Boots|Waistcloth|Greaves|Loincloth)$/i,
      '',
    )
    .trim();
  return stripped.length >= 3 ? `${stripped} Set` : 'Standalone Pieces';
}

function buildArmor(): ArmorEntry[] {
  const raw = loadToolkitJson<ToolkitArmor[]>('armor.json');
  const seen = new Set<string>();
  const out: ArmorEntry[] = [];

  for (const a of raw) {
    if (seen.has(a.slug)) continue;
    seen.add(a.slug);
    const pct = (rate: number) => Math.round((1 - rate) * 1000) / 10;
    const setName = inferArmorSetName(a.name);
    const dlc = detectArmorDlc(a.name);

    out.push({
      id: `armor-${a.slug}`,
      slug: a.slug,
      name: a.name,
      setName,
      dlc,
      slot: a.slot,
      weight: a.weight,
      poise: Math.round((1 - a.poiseRate) * 10000) / 100,
      durability: a.durability,
      absorption: {
        physical: pct(a.cutRates.physical),
        strike: pct(a.cutRates.strike),
        slash: pct(a.cutRates.slash),
        thrust: pct(a.cutRates.thrust),
        magic: pct(a.cutRates.magic),
        fire: pct(a.cutRates.fire),
        lightning: pct(a.cutRates.lightning),
        dark: pct(a.cutRates.dark),
      },
      resist: a.resist,
      ...(SPECIAL_ARMOR_EFFECTS[a.slug] ? { specialEffect: SPECIAL_ARMOR_EFFECTS[a.slug] } : {}),
      location:
        dlc === 'aoa'
          ? 'Found in Painted World of Ariandel or unlocked at the Shrine Handmaid.'
          : dlc === 'trc'
            ? 'Found in The Dreg Heap or The Ringed City, or unlocked at the Shrine Handmaid.'
            : 'Found across Lothric, dropped by enemies, or purchased from the Shrine Handmaid.',
    });
  }

  return out.sort((a, b) => a.name.localeCompare(b.name));
}

/* ==================== RINGS ==================== */
function formatRingEffect(effects: Record<string, unknown>[], fallback?: string): string {
  if (fallback && fallback.trim().length > 0) return cleanText(fallback);
  const parts: string[] = [];
  for (const e of effects) {
    const kind = String(e.kind ?? '');
    if (kind === 'stat') {
      parts.push(`+${e.value} ${String(e.stat ?? '').toUpperCase()}`);
    } else if (kind === 'maxHp' && typeof e.rate === 'number') {
      parts.push(`+${Math.round((e.rate - 1) * 1000) / 10}% Max HP`);
    } else if (kind === 'maxStamina' && typeof e.rate === 'number') {
      parts.push(`+${Math.round((e.rate - 1) * 1000) / 10}% Max Stamina`);
    } else if (kind === 'equipLoad' && typeof e.rate === 'number') {
      parts.push(`+${Math.round((e.rate - 1) * 1000) / 10}% Max Equip Load`);
    } else if (kind === 'staminaRegen') {
      parts.push(`+${e.value} Stamina/sec`);
    } else if (kind === 'itemDiscovery') {
      parts.push(`+${e.value} Item Discovery`);
    } else if (kind === 'souls' && typeof e.rate === 'number') {
      parts.push(`+${Math.round((e.rate - 1) * 100)}% Souls`);
    } else if (kind === 'slots') {
      parts.push(`+${e.value} Attunement Slots`);
    } else if (kind === 'poise') {
      parts.push(`+${e.value}% Poise`);
    } else if (kind === 'castSpeed') {
      parts.push(`+${e.value} Virtual DEX (cast speed)`);
    } else if (kind === 'killHeal') {
      parts.push(`Restores ${e.amount} HP per kill`);
    } else if (kind === 'estusHp' && typeof e.rate === 'number') {
      parts.push(`+${Math.round((e.rate - 1) * 100)}% Estus HP recovery`);
    } else if (kind === 'estusFp' && typeof e.rate === 'number') {
      parts.push(`+${Math.round((e.rate - 1) * 100)}% Ashen Estus FP recovery`);
    } else if (kind === 'spellDamage' && typeof e.rate === 'number') {
      parts.push(`+${Math.round((e.rate - 1) * 100)}% Spell damage`);
    } else if (kind === 'damageTaken' && e.rates && typeof e.rates === 'object') {
      const r = e.rates as Record<string, number>;
      const reduced = Object.entries(r)
        .filter(([, v]) => v < 1)
        .map(([k, v]) => `+${Math.round((1 - v) * 100)}% ${k} absorption`);
      if (reduced.length) parts.push(reduced.join(', '));
    }
  }
  return parts.length > 0 ? parts.join('; ') : 'Special passive ring effect (see details).';
}

function buildRings(): RingEntry[] {
  const infos = loadToolkitJson<ToolkitRingInfo[]>('ringInfo.json');
  const notes = loadToolkitJson<Record<string, ToolkitRingNote>>('ringNotes.json');

  const out: RingEntry[] = [];

  for (const r of infos) {
    const note = notes[r.slug];
    const locations = note?.locations ?? [];
    const wikiEffects = note?.wikiEffects ?? [];

    const versions: RingVersion[] = r.versions.map((v, idx) => {
      const loc = locations[idx] ? cleanText(locations[idx]) : 'Found in Lothric.';
      const locLower = loc.toLowerCase();
      let ngCycle: RingVersion['ngCycle'] = 'NG';
      if (v.level === 3 && (locLower.includes('ringed') || locLower.includes('dreg heap'))) {
        ngCycle = 'DLC (NG)';
      } else if (v.level === 1) {
        ngCycle = 'NG+';
      } else if (v.level >= 2) {
        ngCycle = 'NG++';
      }

      return {
        level: v.level,
        label: v.level === 0 ? 'Base' : `+${v.level}`,
        weight: v.weight,
        effect: formatRingEffect(v.effects, wikiEffects[idx]),
        location: loc,
        ngCycle,
      };
    });

    out.push({
      id: `ring-${r.slug}`,
      slug: r.slug,
      name: r.name,
      dlc: detectRingDlc(r.slug, locations),
      ringCategory: note?.category ?? 'Utility',
      summary: note?.summary ? cleanText(note.summary) : versions[0]?.effect ?? r.name,
      details: note?.details ? cleanText(note.details) : undefined,
      versions,
    });
  }

  return out.sort((a, b) => a.name.localeCompare(b.name));
}

/* ==================== SPELLS ==================== */
function buildSpells(scraped: ScrapedFextralifeBundle | null): SpellEntry[] {
  const raw = loadToolkitJson<ToolkitSpell[]>('spells.json');
  const seen = new Set<string>();
  const out: SpellEntry[] = [];

  for (const s of raw) {
    if (seen.has(s.slug)) continue;
    seen.add(s.slug);

    const web = scraped?.spells[s.slug];
    const effect =
      web?.effect && web.effect.length > 4
        ? cleanText(web.effect)
        : `Casts ${s.name} (${s.school}) for ${s.fp} FP.`;
    const location =
      web?.location && web.location.length > 4
        ? cleanText(web.location)
        : 'Learned from spell teachers, transposed from Boss Souls, or found as treasure.';

    const damageType =
      s.school === 'sorcery'
        ? s.name.toLowerCase().includes('dark') || s.name.toLowerCase().includes('deep') || s.name.toLowerCase().includes('dreg') || s.name.toLowerCase().includes('affinity')
          ? 'Dark'
          : 'Magic'
        : s.school === 'pyromancy'
          ? s.name.toLowerCase().includes('black')
            ? 'Dark'
            : 'Fire'
          : s.name.toLowerCase().includes('lightning') || s.name.toLowerCase().includes('sunlight')
            ? 'Lightning'
            : s.name.toLowerCase().includes('gnaw') || s.name.toLowerCase().includes('lifehunt') || s.name.toLowerCase().includes('dead again')
              ? 'Dark'
              : 'Support / Physical';

    out.push({
      id: `spell-${s.slug}`,
      slug: s.slug,
      name: s.name,
      dlc: detectSpellDlc(s.slug),
      school: s.school,
      fpCost: s.fp,
      staminaCost: s.fp >= 30 ? 'High (~35–55)' : s.fp >= 16 ? 'Medium (~22–34)' : 'Low (~12–21)',
      slots: s.slots,
      requirements: { int: s.int, fth: s.fth },
      damageType,
      summary: effect.length > 120 ? `${effect.slice(0, 117)}…` : effect,
      effect,
      location,
    });
  }

  return out.sort((a, b) => a.name.localeCompare(b.name));
}

/* ==================== ITEMS ==================== */
function buildItems(): ItemEntry[] {
  const quickItems = loadToolkitJson<ToolkitItem[]>('items.json');
  const ammoList = loadToolkitJson<ToolkitAmmo[]>('ammo.json');
  const weaponBuffs = loadToolkitJson<ToolkitWeaponBuff[]>('weaponBuffs.json');
  const buffNotes = loadToolkitJson<Record<string, ToolkitBuffNote>>('buffNotes.json');

  const bySlug = new Map<string, ItemEntry>();

  for (const k of CURATED_ITEMS) {
    bySlug.set(k.slug, k);
  }

  // Weapon Buff consumables (Resins & Bundles)
  for (const b of weaponBuffs) {
    if (b.kind !== 'consumable') continue;
    const note = buffNotes[String(b.spEffectId)];
    const elemLabel = b.element
      ? `+${b.base} ${b.element[0].toUpperCase() + b.element.slice(1)} AR for ${b.duration}s`
      : b.status
        ? `+${b.status.buildup} ${b.status.type} buildup for ${b.duration}s`
        : `Weapon buff for ${b.duration}s`;

    bySlug.set(b.slug, {
      id: `item-${b.slug}`,
      slug: b.slug,
      name: b.name,
      dlc: 'base',
      itemCategory: 'Weapon Buff',
      maxCarry: 5,
      weight: 0,
      summary: note?.summary ? cleanText(note.summary) : elemLabel,
      effects: [elemLabel, ...(note?.details ? [cleanText(note.details)] : [])],
      locations: [
        note?.location && note.location.length > 2
          ? cleanText(note.location)
          : 'Purchased from Shrine Handmaid (after delivering relevant Ashes), Greirat, or Unbreakable Patches.',
      ],
      uses: ['Apply to any buffable right-hand weapon before boss encounters or tough enemies.'],
    });
  }

  // Ammunition
  for (const a of ammoList) {
    const dmgParts = DAMAGE_KEYS.filter((k) => a.damage[k] > 0).map(
      (k) => `${a.damage[k]} ${k[0].toUpperCase() + k.slice(1)}`,
    );
    const kindLabel =
      a.kind === 'greatarrow' ? 'Greatarrow' : a.kind === 'bolt' ? 'Crossbow Bolt' : 'Arrow';
    bySlug.set(a.slug, {
      id: `item-${a.slug}`,
      slug: a.slug,
      name: a.name,
      dlc: a.slug.includes('millwood') ? 'aoa' : 'base',
      itemCategory: 'Ammo',
      maxCarry: a.maxCount,
      weight: a.weight,
      summary: `${kindLabel} dealing ${dmgParts.join(' + ')} damage.`,
      effects: [
        `Damage: ${dmgParts.join(', ')}`,
        ...(a.physType ? [`Physical type: ${a.physType}`] : []),
      ],
      locations: ['Purchased from Greirat of the Undead Settlement, Shrine Handmaid, or looted across Lothric.'],
      uses: [`Equipped in the ${kindLabel.toLowerCase()} slots for ranged attacks and enemy pulling.`],
    });
  }

  // Remaining Quick Items
  for (const q of quickItems) {
    if (bySlug.has(q.slug)) continue;
    const isMp = /soapstone|eye orb|crystal|way of white|dried finger|seed of a giant/i.test(q.name);
    const dlc: DlcTag = /filianore|spear fragment|young grass/i.test(q.name) ? 'trc' : 'base';

    bySlug.set(q.slug, {
      id: `item-${q.slug}`,
      slug: q.slug,
      name: q.name,
      dlc,
      itemCategory: isMp ? 'Multiplayer' : 'Consumable',
      maxCarry: q.maxCount,
      weight: q.weight,
      summary: q.throwable
        ? `Throwable quick item (max carry ${q.maxCount}).`
        : isMp
          ? `Online multiplayer item used for summoning, invading, or covenant interactions.`
          : `Consumable utility item (max carry ${q.maxCount}).`,
      effects: [
        q.throwable ? 'Thrown toward locked-on or free-aimed targets.' : 'Used from the quick-item belt or inventory.',
      ],
      locations: ['Found as loot across Lothric or purchased from hub merchants (Shrine Handmaid, Greirat, Patches).'],
      uses: [isMp ? 'Used for co-op, PvP, or invasion management.' : 'Quick-slot utility for combat and exploration.'],
    });
  }

  return [...bySlug.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/* ==================== BOSSES ==================== */
const MULT_TYPES: DamageAffinity['type'][] = [
  'standard',
  'slash',
  'strike',
  'thrust',
  'magic',
  'fire',
  'lightning',
  'dark',
];

function buildBosses(): BossEntry[] {
  const enemies = loadToolkitJson<ToolkitEnemy[]>('enemies.json');
  const enemyMap = new Map(enemies.map((e) => [e.name.toLowerCase(), e]));

  return BOSSES_SEED.map((seed) => {
    const tk = seed.toolkitEnemyName
      ? enemyMap.get(seed.toolkitEnemyName.toLowerCase())
      : enemyMap.get(seed.name.toLowerCase());

    const affinityMap = new Map<DamageAffinity['type'], DamageAffinity>();

    if (tk && tk.multiplier.length >= 8) {
      for (let i = 0; i < 8; i++) {
        const type = MULT_TYPES[i];
        const m = tk.multiplier[i];
        let rating: DamageAffinity['rating'] = 'neutral';
        if (m === 0) rating = 'immune';
        else if (m <= 0.72) rating = 'resistant';
        else if (m >= 1.1) rating = 'weak';

        affinityMap.set(type, { type, rating, multiplier: m });
      }
    }

    // Merge curated status & boss-specific notes (without overwriting exact game multipliers)
    for (const extra of seed.extraAffinities ?? []) {
      const existing = affinityMap.get(extra.type);
      if (existing) {
        affinityMap.set(extra.type, {
          ...existing,
          rating: existing.rating === 'neutral' ? extra.rating : existing.rating,
          note: extra.note ?? existing.note,
        });
      } else {
        affinityMap.set(extra.type, extra);
      }
    }

    const { toolkitEnemyName: _t, extraAffinities: _e, ...rest } = seed;

    return {
      ...rest,
      ...(tk && tk.defense.length >= 5
        ? {
            defenses: {
              physical: tk.defense[0],
              magic: tk.defense[1],
              fire: tk.defense[2],
              lightning: tk.defense[3],
              dark: tk.defense[4],
            },
          }
        : {}),
      affinities: [...affinityMap.values()],
    };
  });
}

/* ==================== SEARCH INDEX ==================== */
function buildSearchIndex(chunks: {
  areas: AreaEntry[];
  bosses: BossEntry[];
  weapons: WeaponEntry[];
  shields: ShieldEntry[];
  armor: ArmorEntry[];
  items: ItemEntry[];
  rings: RingEntry[];
  spells: SpellEntry[];
  covenants: CovenantEntry[];
  npcs: NpcEntry[];
  'lore-mechanics': LoreMechanicsEntry[];
}): SearchIndexPayload {
  const entries: SearchIndexEntry[] = [];

  for (const a of chunks.areas) {
    entries.push({
      id: a.id,
      slug: a.slug,
      name: a.name,
      category: 'areas',
      route: `/areas/${a.slug}`,
      dlc: a.dlc,
      subtitle: `${a.region} · ${a.bonfires.length} bonfires`,
      snippet: a.summary,
    });
  }

  for (const b of chunks.bosses) {
    entries.push({
      id: b.id,
      slug: b.slug,
      name: b.name,
      category: 'bosses',
      route: `/bosses/${b.slug}`,
      dlc: b.dlc,
      subtitle: `${b.kind === 'boss' ? 'Boss' : b.kind === 'miniboss' ? 'Mini-Boss' : 'Enemy'} · ${b.areaName}`,
      snippet: b.summary,
      aliases:
        b.slug === 'lothric-younger-prince'
          ? ['Twin Princes', 'Lorian', 'Lothric']
          : b.slug === 'champions-gravetender'
            ? ["Champion's Gravetender", 'Gravetender Greatwolf']
            : b.slug === 'demon-prince'
              ? ['Demon in Pain', 'Demon from Below', 'Demon Prince']
              : undefined,
    });
  }

  for (const w of chunks.weapons) {
    entries.push({
      id: w.id,
      slug: w.slug,
      name: w.name,
      category: 'weapons',
      route: `/weapons/${w.slug}`,
      dlc: w.dlc,
      subtitle: `${w.weaponType} · ${w.physType} · ${w.weaponArt}`,
      snippet: w.summary,
    });
  }

  for (const s of chunks.shields) {
    entries.push({
      id: s.id,
      slug: s.slug,
      name: s.name,
      category: 'shields',
      route: `/shields/${s.slug}`,
      dlc: s.dlc,
      subtitle: `${s.shieldClass} · ${s.guardAbsorption.physical}% Phys · ${s.weaponArt}`,
      snippet: s.summary,
    });
  }

  for (const a of chunks.armor) {
    entries.push({
      id: a.id,
      slug: a.slug,
      name: a.name,
      category: 'armor',
      route: `/armor/${a.slug}`,
      dlc: a.dlc,
      subtitle: `${a.setName} · ${a.slot} · Poise ${a.poise.toFixed(1)}`,
      snippet: `${a.absorption.physical}% physical absorption, ${a.weight} wt.`,
      linkable: false,
    });
  }

  for (const it of chunks.items) {
    entries.push({
      id: it.id,
      slug: it.slug,
      name: it.name,
      category: 'items',
      route: `/items/${it.slug}`,
      dlc: it.dlc,
      subtitle: it.itemCategory,
      snippet: it.summary,
    });
  }

  for (const r of chunks.rings) {
    entries.push({
      id: r.id,
      slug: r.slug,
      name: r.name,
      category: 'rings',
      route: `/rings/${r.slug}`,
      dlc: r.dlc,
      subtitle: `${r.ringCategory} · ${r.versions.map((v) => v.label).join('/')}`,
      snippet: r.summary,
    });
  }

  for (const sp of chunks.spells) {
    entries.push({
      id: sp.id,
      slug: sp.slug,
      name: sp.name,
      category: 'spells',
      route: `/spells/${sp.slug}`,
      dlc: sp.dlc,
      subtitle: `${sp.school} · ${sp.fpCost} FP · ${sp.slots} slot${sp.slots > 1 ? 's' : ''}`,
      snippet: sp.summary,
    });
  }

  for (const cov of chunks.covenants) {
    entries.push({
      id: cov.id,
      slug: cov.slug,
      name: cov.name,
      category: 'covenants',
      route: `/covenants/${cov.slug}`,
      dlc: cov.dlc,
      subtitle: `Offering: ${cov.offeringItem}`,
      snippet: cov.summary,
    });
  }

  for (const npc of chunks.npcs) {
    entries.push({
      id: npc.id,
      slug: npc.slug,
      name: npc.name,
      category: 'npcs',
      route: `/npcs/${npc.slug}`,
      dlc: npc.dlc,
      subtitle: `${npc.role} · ${npc.startingLocation}`,
      snippet: npc.summary,
      aliases:
        npc.slug === 'unbreakable-patches'
          ? ['Patches']
          : npc.slug === 'amnesiac-lapp'
            ? ['Lapp']
            : npc.slug === 'greirat-of-the-undead-settlement'
              ? ['Greirat']
              : npc.slug === 'siegward-of-catarina'
                ? ['Siegward']
                : npc.slug === 'anri-of-astora'
                  ? ['Anri']
                  : npc.slug === 'sirris-of-the-sunless-realms'
                    ? ['Sirris']
                    : undefined,
    });
  }

  for (const l of chunks['lore-mechanics']) {
    entries.push({
      id: l.id,
      slug: l.slug,
      name: l.name,
      category: 'lore-mechanics',
      route: `/lore/${l.slug}`,
      dlc: l.dlc,
      subtitle: l.kind[0].toUpperCase() + l.kind.slice(1),
      snippet: l.summary,
      linkable: false,
    });
  }

  const counts = Object.fromEntries(
    (Object.keys(chunks) as CategoryKey[]).map((k) => [k, chunks[k].length]),
  ) as Record<CategoryKey, number>;

  return {
    version: '1.15.2',
    generatedAt: new Date().toISOString(),
    counts,
    entries,
  };
}

function main() {
  const outDir = path.resolve(process.cwd(), 'public', 'data');
  fs.mkdirSync(outDir, { recursive: true });

  const scraped = loadScrapedBundle();
  if (scraped) {
    console.log(`[build-data] Loaded cached Fextralife scrape (${scraped.scrapedAt})`);
  } else {
    console.log('[build-data] No .cache/parsed-fextralife.json found — using toolkit baseline + curated data.');
  }

  const chunks = {
    areas: AREAS_DATA,
    bosses: buildBosses(),
    weapons: buildWeapons(),
    shields: buildShields(scraped),
    armor: buildArmor(),
    items: buildItems(),
    rings: buildRings(),
    spells: buildSpells(scraped),
    covenants: COVENANTS_DATA,
    npcs: NPCS_DATA,
    'lore-mechanics': LORE_MECHANICS_DATA,
  };

  for (const [key, data] of Object.entries(chunks)) {
    const file = path.join(outDir, `${key}.json`);
    const json = JSON.stringify(data);
    fs.writeFileSync(file, json, 'utf8');
    console.log(`  wrote public/data/${key}.json (${data.length} entries, ${(json.length / 1024).toFixed(1)} KB)`);
  }

  const searchIndex = buildSearchIndex(chunks);
  const indexJson = JSON.stringify(searchIndex);
  fs.writeFileSync(path.join(outDir, 'search-index.json'), indexJson, 'utf8');
  console.log(
    `  wrote public/data/search-index.json (${searchIndex.entries.length} entries, ${(indexJson.length / 1024).toFixed(1)} KB)`,
  );
}

main();
