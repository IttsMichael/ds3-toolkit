import type { DlcTag } from '../../src/types/wiki';

const AOA_WEAPONS = new Set([
  'onyx-blade',
  'follower-sabre',
  'follower-javelin',
  'follower-torch',
  'crow-quills',
  'crow-talons',
  'millwood-battle-axe',
  'quakestone-hammer',
  'earth-seeker',
  'friedes-great-scythe',
  'rose-of-ariandel',
  'valorheart',
  'millwood-greatbow',
  'pyromancers-parting-flame',
]);

const TRC_WEAPONS = new Set([
  'aquamarine-dagger',
  'murky-hand-scythe',
  'ringed-knight-straight-sword',
  'gaels-greatsword',
  'ringed-knight-paired-greatswords',
  'harald-curved-greatsword',
  'demons-scar',
  'frayed-blade',
  'splitleaf-greatsword',
  'crucifix-of-the-mad-king',
  'ringed-knight-spear',
  'ledos-great-hammer',
  'white-birch-bow',
  'repeating-crossbow',
  'murky-longstaff',
  'preachers-right-arm',
  'sacred-chime-of-filianore',
  'lothric-war-banner',
  'giant-door-shield',
]);

const AOA_SHIELDS = new Set(['ethereal-oak-shield', 'follower-shield']);
const TRC_SHIELDS = new Set(['dragonhead-shield', 'dragonhead-greatshield', 'giant-door-shield']);

const AOA_SPELLS = new Set([
  'frozen-weapon',
  'snap-freeze',
  'way-of-white-corona',
  'floating-chaos',
]);

const TRC_SPELLS = new Set([
  'great-soul-dregs',
  'old-moonlight',
  'projected-heal',
  'lightning-arrow',
  'flame-fan',
  'seething-chaos',
]);

const AOA_RINGS = new Set(['chillbite-ring']);

const AOA_ARMOR_KEYWORDS = ['millwood', 'follower', 'slave knight', 'vilhelm', 'ordained'];
const TRC_ARMOR_KEYWORDS = [
  'ringed knight',
  'harald',
  'lapp',
  'ruin',
  'shira',
  'iron dragonslayer',
  'black witch',
  'desert pyromancer',
  'antiquated plain',
  'blindfold mask',
  'white preacher',
];

export function detectWeaponDlc(slug: string): DlcTag {
  if (AOA_WEAPONS.has(slug)) return 'aoa';
  if (TRC_WEAPONS.has(slug)) return 'trc';
  return 'base';
}

export function detectShieldDlc(slug: string): DlcTag {
  if (AOA_SHIELDS.has(slug)) return 'aoa';
  if (TRC_SHIELDS.has(slug)) return 'trc';
  return 'base';
}

export function detectSpellDlc(slug: string): DlcTag {
  if (AOA_SPELLS.has(slug)) return 'aoa';
  if (TRC_SPELLS.has(slug)) return 'trc';
  return 'base';
}

export function detectRingDlc(slug: string, locations: string[]): DlcTag {
  if (AOA_RINGS.has(slug)) return 'aoa';
  const joined = locations.join(' ').toLowerCase();
  if (joined.includes('dreg heap') || joined.includes('ringed city')) return 'trc';
  if (joined.includes('ariandel')) return 'aoa';
  return 'base';
}

export function detectArmorDlc(name: string): DlcTag {
  const lower = name.toLowerCase();
  if (AOA_ARMOR_KEYWORDS.some((k) => lower.includes(k))) return 'aoa';
  if (TRC_ARMOR_KEYWORDS.some((k) => lower.includes(k))) return 'trc';
  return 'base';
}
