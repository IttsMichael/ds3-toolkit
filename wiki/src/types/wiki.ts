export type DlcTag = 'base' | 'aoa' | 'trc';

export type CategoryKey =
  | 'areas'
  | 'bosses'
  | 'weapons'
  | 'shields'
  | 'armor'
  | 'items'
  | 'rings'
  | 'spells'
  | 'covenants'
  | 'npcs'
  | 'lore-mechanics';

export type RouteCategory =
  | 'areas'
  | 'bosses'
  | 'weapons'
  | 'shields'
  | 'armor'
  | 'items'
  | 'rings'
  | 'spells'
  | 'covenants'
  | 'npcs'
  | 'lore';

export type DamageType = 'physical' | 'magic' | 'fire' | 'lightning' | 'dark';
export type PhysSubType = 'Standard' | 'Slash' | 'Strike' | 'Thrust';
export type ScalingStat = 'str' | 'dex' | 'int' | 'fth' | 'lck';
export type ScalingGrade = 'S' | 'A' | 'B' | 'C' | 'D' | 'E' | '-';
export type StatusType = 'bleed' | 'poison' | 'frost' | 'curse';

export type AffinityRating = 'weak' | 'neutral' | 'resistant' | 'immune';

export interface SearchIndexEntry {
  id: string;
  slug: string;
  name: string;
  category: CategoryKey;
  route: string;
  dlc: DlcTag;
  subtitle: string;
  snippet: string;
  aliases?: string[];
  linkable?: boolean;
}

export interface SearchIndexPayload {
  version: string;
  generatedAt: string;
  counts: Record<CategoryKey, number>;
  entries: SearchIndexEntry[];
}

/* ==================== 1. AREAS & WALKTHROUGHS ==================== */

export interface AreaBonfire {
  name: string;
  notes?: string;
}

export interface AreaConnection {
  targetSlug: string;
  targetName: string;
  via: string;
  type: 'path' | 'shortcut' | 'warp' | 'boss-gate';
}

export interface AreaWalkthroughStep {
  title: string;
  summary: string;
  warning?: string;
}

export interface AreaEntry {
  id: string;
  slug: string;
  name: string;
  dlc: DlcTag;
  region: string;
  order: number;
  optional: boolean;
  recommendedLevel: string;
  recommendedUpgrade: string;
  summary: string;
  bonfires: AreaBonfire[];
  connections: AreaConnection[];
  bosses: string[]; // boss slugs
  notableEnemies: string[];
  npcEncounters: string[]; // npc slugs
  notableLoot: string[];
  shortcuts: string[];
  walkthrough: AreaWalkthroughStep[];
}

/* ==================== 2. BOSSES & ENEMIES ==================== */

export interface BossPhase {
  phase: number;
  name: string;
  trigger: string;
  summary: string;
  keyMoves: string[];
}

export interface BossSummon {
  name: string;
  npcSlug?: string;
  location: string;
  condition?: string;
}

export interface DamageAffinity {
  type: 'standard' | 'slash' | 'strike' | 'thrust' | 'magic' | 'fire' | 'lightning' | 'dark' | 'bleed' | 'poison' | 'frost';
  rating: AffinityRating;
  multiplier?: number;
  note?: string;
}

export interface BossEntry {
  id: string;
  slug: string;
  name: string;
  kind: 'boss' | 'miniboss' | 'enemy';
  dlc: DlcTag;
  optional: boolean;
  isLordOfCinder?: boolean;
  areaSlug: string;
  areaName: string;
  prerequisites: string;
  summary: string;
  hpNg: number | null;
  hpNgPlus: number | null;
  soulsNg: number | null;
  soulsNgPlus: number | null;
  parryable: boolean | 'partial';
  poiseBreakable: boolean;
  defenses?: {
    physical: number;
    magic: number;
    fire: number;
    lightning: number;
    dark: number;
  };
  affinities: DamageAffinity[];
  phases: BossPhase[];
  drops: string[];
  summons: BossSummon[];
  strategy: string[];
}

/* ==================== 3. WEAPONS, SHIELDS & ARMOR ==================== */

export interface UpgradeRow {
  level: number;
  damage: Record<DamageType, number>;
  scaling: Record<ScalingStat, ScalingGrade>;
  status?: Partial<Record<'bleed' | 'poison' | 'frost', number>>;
}

export interface WeaponInfusionTable {
  infusion: string;
  buffable: boolean;
  rows: UpgradeRow[];
}

export interface WeaponEntry {
  id: string;
  slug: string;
  name: string;
  dlc: DlcTag;
  weaponType: string;
  physType: PhysSubType;
  weight: number;
  maxUpgrade: 5 | 10;
  upgradeMaterial: 'Titanite' | 'Twinkling Titanite' | 'Titanite Scale' | 'None';
  infusable: boolean;
  buffable: boolean;
  paired: boolean;
  casts: ('sorcery' | 'miracle' | 'pyromancy')[];
  requirements: { str: number; dex: number; int: number; fth: number };
  baseDamage: Record<DamageType, number>;
  maxBaseDamage: Record<DamageType, number>;
  maxScaling: Record<ScalingStat, ScalingGrade>;
  statusBase?: Partial<Record<'bleed' | 'poison' | 'frost', number>>;
  weaponArt: string;
  weaponArtEffect?: string;
  summary: string;
  location: string;
  infusions: WeaponInfusionTable[];
}

export interface ShieldEntry {
  id: string;
  slug: string;
  name: string;
  dlc: DlcTag;
  shieldClass: 'Small Shield' | 'Standard Shield' | 'Greatshield';
  weight: number;
  maxUpgrade: 5 | 10;
  upgradeMaterial: 'Titanite' | 'Twinkling Titanite' | 'Titanite Scale';
  infusable: boolean;
  requirements: { str: number; dex: number; int: number; fth: number };
  guardAbsorption: Record<DamageType, number>;
  stabilityBase: number;
  stabilityMax: number;
  weaponArt: string;
  summary: string;
  location: string;
}

export interface ArmorEntry {
  id: string;
  slug: string;
  name: string;
  setName: string;
  dlc: DlcTag;
  slot: 'head' | 'chest' | 'hands' | 'legs';
  weight: number;
  poise: number;
  durability: number;
  absorption: {
    physical: number;
    strike: number;
    slash: number;
    thrust: number;
    magic: number;
    fire: number;
    lightning: number;
    dark: number;
  };
  resist: Record<StatusType, number>;
  specialEffect?: string;
  location: string;
}

/* ==================== 4. ITEMS, RINGS, SPELLS & COVENANTS ==================== */

export interface ItemEntry {
  id: string;
  slug: string;
  name: string;
  dlc: DlcTag;
  itemCategory:
    | 'Consumable'
    | 'Weapon Buff'
    | 'Ammo'
    | 'Upgrade Material'
    | 'Key Item'
    | 'Multiplayer'
    | 'Boss Soul'
    | 'Ashes & Tomes';
  maxCarry: number | null;
  weight: number;
  fpCost?: number | null;
  summary: string;
  effects: string[];
  locations: string[];
  uses: string[];
}

export interface RingVersion {
  level: number; // 0, 1, 2, 3
  label: string; // Base, +1, +2, +3
  weight: number;
  effect: string;
  location: string;
  ngCycle: 'NG' | 'NG+' | 'NG++' | 'DLC (NG)';
}

export interface RingEntry {
  id: string;
  slug: string;
  name: string;
  dlc: DlcTag;
  ringCategory: string;
  summary: string;
  details?: string;
  versions: RingVersion[];
}

export interface SpellEntry {
  id: string;
  slug: string;
  name: string;
  dlc: DlcTag;
  school: 'sorcery' | 'miracle' | 'pyromancy';
  fpCost: number;
  staminaCost: string;
  slots: number;
  requirements: { int: number; fth: number };
  damageType?: string;
  summary: string;
  effect: string;
  location: string;
  notes?: string;
}

export interface CovenantReward {
  rank: number;
  offeringsRequired: number;
  rewardName: string;
  rewardSlug?: string;
  rewardRoute?: string;
}

export interface CovenantEntry {
  id: string;
  slug: string;
  name: string;
  dlc: DlcTag;
  leader: string;
  leaderSlug?: string;
  altarLocation: string;
  offeringItem: string;
  summary: string;
  mechanics: string[];
  howToJoin: string;
  rewards: CovenantReward[];
}

/* ==================== 5. NPCS & QUESTLINES ==================== */

export interface QuestStep {
  id: string;
  order: number;
  title: string;
  locationSlug?: string;
  locationName: string;
  trigger: string;
  outcome: string;
  dependsOn?: string[]; // step ids
  deadline?: string; // e.g. "Before defeating Abyss Watchers"
  failCondition?: string;
  optional?: boolean;
  branch?: string;
}

export interface QuestWarning {
  severity: 'critical' | 'caution';
  title: string;
  detail: string;
  cutoffTrigger: string;
}

export interface ShopItem {
  name: string;
  cost: number | string;
  condition?: string;
}

export interface NpcEntry {
  id: string;
  slug: string;
  name: string;
  role: string;
  dlc: DlcTag;
  summary: string;
  startingLocation: string;
  startingAreaSlug?: string;
  affiliations?: string[];
  warnings: QuestWarning[];
  questSteps: QuestStep[];
  rewards: string[];
  dropsOnKill: string[];
  shopInventory?: ShopItem[];
}

/* ==================== 6. LORE, MECHANICS & FORMULAS ==================== */

export interface MechanicsTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface LoreMechanicsSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  formula?: string;
  table?: MechanicsTable;
}

export interface LoreMechanicsEntry {
  id: string;
  slug: string;
  name: string;
  kind: 'mechanics' | 'formula' | 'lore';
  dlc: DlcTag;
  summary: string;
  sections: LoreMechanicsSection[];
  relatedSlugs?: string[];
}

/* ==================== CATEGORY MAP ==================== */

export interface CategoryDataMap {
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
}
