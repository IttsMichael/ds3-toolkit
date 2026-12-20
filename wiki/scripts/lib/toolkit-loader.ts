import fs from 'node:fs';
import path from 'node:path';
import type { DamageType, ScalingGrade, ScalingStat } from '../../src/types/wiki';

export interface ToolkitWeapon {
  id: number;
  name: string;
  slug: string;
  weaponType: string;
  sortId: number;
  weight: number;
  maxUpgrade: number;
  paired: boolean;
  physType: 0 | 1 | 2 | 3;
  buffable: boolean;
  castsSpells: boolean;
  casts: ('sorcery' | 'miracle' | 'pyromancy')[];
  requirements: { str: number; dex: number; int: number; fth: number };
  infusions: Record<
    string,
    {
      baseDamage: Record<DamageType, number>;
      scaling: Record<ScalingStat, number>;
      reinforceId: number;
      buffable: boolean;
      statusByLevel: Partial<Record<'bleed' | 'poison' | 'frost', number>>[];
    }
  >;
}

export interface ToolkitWeaponNote {
  summary: string;
  location: string;
  skill?: string;
  skillEffect?: string;
  upgrade?: string;
  wiki?: string;
}

export interface ToolkitReinforce {
  atkRates: Record<DamageType, number>;
  scalingRates: Record<ScalingStat, number>;
}

export interface ToolkitArmor {
  id: number;
  name: string;
  slug: string;
  slot: 'head' | 'chest' | 'hands' | 'legs';
  sortId: number;
  weight: number;
  poiseRate: number;
  cutRates: Record<
    'physical' | 'strike' | 'slash' | 'thrust' | 'magic' | 'fire' | 'lightning' | 'dark',
    number
  >;
  resist: Record<'bleed' | 'poison' | 'frost' | 'curse', number>;
  durability: number;
  spEffectIds: number[];
}

export interface ToolkitRingInfo {
  name: string;
  slug: string;
  sortId: number;
  versions: {
    id: number;
    name: string;
    level: number;
    weight: number;
    spEffectId: number;
    condition: string | null;
    effects: Record<string, unknown>[];
  }[];
}

export interface ToolkitRingNote {
  category: string;
  summary: string;
  details?: string;
  locations: string[];
  wikiEffects?: string[];
  wiki?: string;
}

export interface ToolkitSpell {
  id: number;
  name: string;
  slug: string;
  school: 'sorcery' | 'miracle' | 'pyromancy';
  sortId: number;
  fp: number;
  slots: number;
  int: number;
  fth: number;
}

export interface ToolkitEnemy {
  name: string;
  boss?: boolean;
  defense: number[];
  multiplier: number[];
}

export interface ToolkitShield {
  id: number;
  name: string;
}

export interface ToolkitItem {
  id: number;
  name: string;
  slug: string;
  sortId: number;
  weight: number;
  maxCount: number;
  throwable: boolean;
}

export interface ToolkitAmmo {
  id: number;
  name: string;
  slug: string;
  kind: 'arrow' | 'greatarrow' | 'bolt';
  weight: number;
  damage: Record<DamageType, number>;
  physType: string | null;
  status: Partial<Record<'bleed' | 'poison' | 'frost', number>>;
  maxCount: number;
}

export interface ToolkitWeaponBuff {
  name: string;
  slug: string;
  spEffectId: number;
  kind: 'consumable' | 'sorcery' | 'miracle' | 'pyromancy';
  element: Exclude<DamageType, 'physical'> | null;
  base: number;
  physRate: number;
  duration: number;
  status: { type: 'bleed' | 'poison' | 'frost'; buildup: number } | null;
}

export interface ToolkitBuffNote {
  summary: string;
  location: string;
  details?: string;
  effect?: string;
}

export function resolveToolkitDataDir(): string {
  if (process.env.DS3_TOOLKIT_DIR) {
    const candidate = path.join(process.env.DS3_TOOLKIT_DIR, 'data');
    if (fs.existsSync(candidate)) return candidate;
    if (fs.existsSync(process.env.DS3_TOOLKIT_DIR)) return process.env.DS3_TOOLKIT_DIR;
  }
  return path.resolve(process.cwd(), 'scripts', 'baseline');
}

export function loadToolkitJson<T>(fileName: string): T {
  const dir = resolveToolkitDataDir();
  const full = path.join(dir, fileName);
  return JSON.parse(fs.readFileSync(full, 'utf8')) as T;
}

/** Exact DS3 1.15.2 scaling grade formula from ds3-toolkit/src/calc/grade.ts */
const GRADE_THRESHOLDS: [number, Exclude<ScalingGrade, '-'>][] = [
  [141, 'S'],
  [101, 'A'],
  [81, 'B'],
  [51, 'C'],
  [21, 'D'],
];

export function computeScalingGrade(coefficient: number, rate: number): ScalingGrade {
  const val = Math.fround(coefficient) * Math.fround(rate);
  if (val <= 0) return '-';
  for (const [min, grade] of GRADE_THRESHOLDS) {
    if (val >= min) return grade;
  }
  return 'E';
}

export function floorDisplay(v: number): number {
  return Math.floor(v + 1e-6);
}
