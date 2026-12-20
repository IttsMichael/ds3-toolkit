import type { CategoryKey, DlcTag, RouteCategory } from '../types/wiki';

export interface CategoryMeta {
  key: CategoryKey;
  route: RouteCategory;
  label: string;
  shortLabel: string;
  pillar: string;
  description: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    key: 'areas',
    route: 'areas',
    label: 'Areas & Walkthroughs',
    shortLabel: 'Areas',
    pillar: 'World',
    description: 'Bonfires, area connections, shortcuts, loot, bosses, NPC encounters, and step-by-step routes across Base Game, Ashes of Ariandel, and The Ringed City.',
  },
  {
    key: 'bosses',
    route: 'bosses',
    label: 'Bosses & Enemies',
    shortLabel: 'Bosses',
    pillar: 'World',
    description: 'Solo NG and NG+ HP and soul rewards, phase breakdowns, patch 1.15.2 damage multipliers, drops, and NPC summons.',
  },
  {
    key: 'weapons',
    route: 'weapons',
    label: 'Weapons',
    shortLabel: 'Weapons',
    pillar: 'Equipment',
    description: '222 upgradeable weapons with patch 1.15.2 base damage, requirements, weapon arts, infusion tables, and +0 to +10 / +5 scaling progressions.',
  },
  {
    key: 'shields',
    route: 'shields',
    label: 'Shields',
    shortLabel: 'Shields',
    pillar: 'Equipment',
    description: '63 small, standard, and greatshields with +0 guard absorption percentages, base and max stability, weapon arts, and locations.',
  },
  {
    key: 'armor',
    route: 'armor',
    label: 'Armor',
    shortLabel: 'Armor',
    pillar: 'Equipment',
    description: '370 armor pieces with single-piece absorption percentages, poise, flat status resistances, weight, and set groupings.',
  },
  {
    key: 'items',
    route: 'items',
    label: 'Items & Consumables',
    shortLabel: 'Items',
    pillar: 'Items & Magic',
    description: 'Upgrade materials, infusion gems, blacksmith coals, key items, weapon resins, ammunition, and quick consumables with pickup locations.',
  },
  {
    key: 'rings',
    route: 'rings',
    label: 'Rings',
    shortLabel: 'Rings',
    pillar: 'Items & Magic',
    description: '71 ring families covering Base, +1, +2, and +3 versions with weights, PvE effects, and NG/NG+/NG++/DLC locations.',
  },
  {
    key: 'spells',
    route: 'spells',
    label: 'Spells',
    shortLabel: 'Spells',
    pillar: 'Items & Magic',
    description: '106 Sorceries, Miracles, and Pyromancies with FP costs, attunement slots, INT/FTH requirements, effects, and locations.',
  },
  {
    key: 'covenants',
    route: 'covenants',
    label: 'Covenants',
    shortLabel: 'Covenants',
    pillar: 'Items & Magic',
    description: 'All 9 covenants with join instructions, multiplayer rules, altars, offering items, and Rank 1 (10) / Rank 2 (30) rewards.',
  },
  {
    key: 'npcs',
    route: 'npcs',
    label: 'NPCs & Questlines',
    shortLabel: 'NPCs',
    pillar: 'Characters',
    description: 'Quest step checklists, cutoff warnings, fail conditions, rewards, and merchant inventories.',
  },
  {
    key: 'lore-mechanics',
    route: 'lore',
    label: 'Lore, Mechanics & Formulas',
    shortLabel: 'Lore & Mechanics',
    pillar: 'Knowledge',
    description: 'Patch 1.15.2 soft caps, scaling formulas, infusions, poise, roll breakpoints, NG+ scaling, status buildup, and lore summaries.',
  },
];

export const CATEGORY_BY_ROUTE: Record<RouteCategory, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((c) => [c.route, c]),
) as Record<RouteCategory, CategoryMeta>;

export const CATEGORY_BY_KEY: Record<CategoryKey, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((c) => [c.key, c]),
) as Record<CategoryKey, CategoryMeta>;

export const HOME_PILLARS: {
  title: string;
  subtitle: string;
  primaryRoute: RouteCategory;
  routes: RouteCategory[];
}[] = [
  {
    title: 'Areas & Walkthroughs',
    subtitle: 'Bonfires, shortcuts, loot, and step-by-step routes through Base Game, Ariandel, and Ringed City.',
    primaryRoute: 'areas',
    routes: ['areas'],
  },
  {
    title: 'Bosses & Enemies',
    subtitle: 'NG/NG+ HP, phase breakdowns, verified elemental weakness badges, movesets, and summons.',
    primaryRoute: 'bosses',
    routes: ['bosses'],
  },
  {
    title: 'Weapons, Shields & Armor',
    subtitle: 'Full stats, requirements, Weapon Arts, +0–+10/+5 upgrade tables, infusions, and poise.',
    primaryRoute: 'weapons',
    routes: ['weapons', 'shields', 'armor'],
  },
  {
    title: 'Items, Rings, Spells & Covenants',
    subtitle: 'Ring +0/+1/+2/+3 versions, spell costs, covenant rank rewards, resins, and key items.',
    primaryRoute: 'rings',
    routes: ['items', 'rings', 'spells', 'covenants'],
  },
  {
    title: 'NPCs & Questlines',
    subtitle: 'Interactive quest flowcharts, cutoff warnings ("Complete X before Y"), fail states, and shops.',
    primaryRoute: 'npcs',
    routes: ['npcs'],
  },
  {
    title: 'Lore, Mechanics & Formulas',
    subtitle: 'Exact 1.15.2 scaling curves, soft caps, poise, equip load breakpoints, NG+, and lore.',
    primaryRoute: 'lore',
    routes: ['lore'],
  },
];

export const DLC_LABELS: Record<DlcTag, string> = {
  base: 'Base Game',
  aoa: 'Ashes of Ariandel',
  trc: 'The Ringed City',
};

export const DLC_SHORT: Record<DlcTag, string> = {
  base: 'Base',
  aoa: 'AoA',
  trc: 'TRC',
};
