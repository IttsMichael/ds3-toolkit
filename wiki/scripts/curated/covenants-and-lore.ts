import type { CovenantEntry, LoreMechanicsEntry } from '../../src/types/wiki';

export const COVENANTS_DATA: CovenantEntry[] = [
  {
    id: 'cov-warriors-of-sunlight',
    slug: 'warriors-of-sunlight',
    name: 'Warriors of Sunlight',
    dlc: 'base',
    leader: 'Altar of Sunlight',
    altarLocation: 'Lothric Castle (Room right of Dragonslayer Armour courtyard)',
    offeringItem: 'Sunlight Medal',
    summary: 'Jolly co-operation covenant granting golden summon signs and rewarding Sunlight Medals for helping hosts defeat bosses (or invading as a golden dark spirit).',
    howToJoin: 'Drop through the hidden floor hole inside the house past the Undead Settlement burning tree plaza to loot the Warrior of Sunlight insignia. Turn in medals later at the Sunlight Altar in Lothric Castle.',
    mechanics: [
      'Turns your White Sign Soapstone golden; every player receives a Sunlight Medal when the host defeats a boss.',
      'Equipping while using Red Eye Orb turns invasions golden and prioritizes hosts with active phantoms.',
      'Sunlight Medals can also be farmed offline from Lothric Knights in Lothric Castle.',
    ],
    rewards: [
      { rank: 1, offeringsRequired: 10, rewardName: 'Sacred Oath', rewardRoute: '/spells/sacred-oath' },
      { rank: 2, offeringsRequired: 30, rewardName: 'Great Lightning Spear', rewardRoute: '/spells/great-lightning-spear' },
    ],
  },
  {
    id: 'cov-way-of-blue',
    slug: 'way-of-blue',
    name: 'Way of Blue',
    dlc: 'base',
    leader: 'High Priestess Emma',
    altarLocation: 'High Wall of Lothric (Cathedral opposite Vordt)',
    offeringItem: 'None',
    summary: 'Defensive PvE covenant that automatically summons Blue Sentinels or Blades of the Darkmoon to protect you whenever a Dark Spirit invades.',
    howToJoin: 'Speak to High Priestess Emma inside the cathedral at the bottom of High Wall of Lothric.',
    mechanics: [
      'Can be equipped mid-invasion to summon blue defenders.',
      'Has no offering items or rank rewards.',
    ],
    rewards: [],
  },
  {
    id: 'cov-blue-sentinels',
    slug: 'blue-sentinels',
    name: 'Blue Sentinels',
    dlc: 'base',
    leader: 'Horace the Hushed',
    leaderSlug: 'horace-the-hushed',
    altarLocation: 'Road of Sacrifices (Halfway Fortress)',
    offeringItem: 'Proof of a Concord Kept',
    summary: 'Auto-summons you as a blue phantom to defend Way of Blue hosts from Dark Spirit invaders; shares rank progression with Blade of the Darkmoon.',
    howToJoin: 'Speak to Horace the Hushed beside Anri of Astora at the Halfway Fortress bonfire.',
    mechanics: [
      'Defeating an invader grants Proof of a Concord Kept.',
      'Offerings are turned in to Company Captain Yorshka in Anor Londo (Prison Tower).',
    ],
    rewards: [
      { rank: 1, offeringsRequired: 10, rewardName: 'Darkmoon Ring', rewardRoute: '/rings/darkmoon-ring' },
      { rank: 2, offeringsRequired: 30, rewardName: 'Darkmoon Blade', rewardRoute: '/spells/darkmoon-blade' },
    ],
  },
  {
    id: 'cov-blade-of-the-darkmoon',
    slug: 'blade-of-the-darkmoon',
    name: 'Blade of the Darkmoon',
    dlc: 'base',
    leader: 'Company Captain Yorshka',
    leaderSlug: 'company-captain-yorshka',
    altarLocation: 'Anor Londo (Prison Tower)',
    offeringItem: 'Proof of a Concord Kept',
    summary: 'Auto-summons members to defeat invaders in Way of Blue hosts’ worlds. Rewards Darkmoon Ring and Darkmoon Blade.',
    howToJoin: 'Learn the Darkmoon Loyalty gesture from Sirris of the Sunless Realms, walk across the invisible bridge from the lower Anor Londo spiral tower, and speak with Company Captain Yorshka.',
    mechanics: [
      'Functions identically to Blue Sentinels, plus earns a Proof of a Concord Well Kept (worth 2) when defeating an Aldrich Faithful invader.',
      'Offline farming: Silver Knights on the Anor Londo staircase drop Proofs of a Concord Kept (stack Symbol of Avarice, Crystal Sage’s Rapier, Gold Serpent Ring +3, and Rusted Coins).',
    ],
    rewards: [
      { rank: 1, offeringsRequired: 10, rewardName: 'Darkmoon Ring', rewardRoute: '/rings/darkmoon-ring' },
      { rank: 2, offeringsRequired: 30, rewardName: 'Darkmoon Blade', rewardRoute: '/spells/darkmoon-blade' },
    ],
  },
  {
    id: 'cov-rosarias-fingers',
    slug: 'rosarias-fingers',
    name: "Rosaria's Fingers",
    dlc: 'base',
    leader: 'Rosaria, Mother of Rebirth',
    altarLocation: 'Cathedral of the Deep (Rosaria’s Bed Chamber)',
    offeringItem: 'Pale Tongue',
    summary: 'Invasion covenant headquartered above Cathedral of the Deep; Rosaria also lets players respec attributes or alter appearance up to 5 times per NG cycle.',
    howToJoin: 'Navigate the upper cathedral rafters, drop onto the balcony, and speak to Rosaria in Rosaria’s Bed Chamber.',
    mechanics: [
      'Warning: Offering a Pale Tongue for covenant rank (or equipping the insignia) fails Sirris of the Sunless Realms’ questline. Using Pale Tongues ONLY for stat rebirth/appearance is safe.',
      'Pale Tongues can be farmed offline from the two Darkwraiths outside Farron Keep Perimeter.',
    ],
    rewards: [
      { rank: 1, offeringsRequired: 10, rewardName: 'Obscuring Ring', rewardRoute: '/rings/obscuring-ring' },
      { rank: 2, offeringsRequired: 30, rewardName: "Man-grub's Staff", rewardRoute: '/weapons/man-grubs-staff' },
    ],
  },
  {
    id: 'cov-mound-makers',
    slug: 'mound-makers',
    name: 'Mound-Makers',
    dlc: 'base',
    leader: 'Altar in Pit of Hollows',
    altarLocation: 'Undead Settlement (Pit of Hollows)',
    offeringItem: 'Vertebra Shackle',
    summary: 'Wildcard purple phantom covenant whose members can harm both hosts and invaders, winning after killing either the host or a target count of phantoms.',
    howToJoin: 'Early route: BEFORE defeating Curse-rotted Greatwood, climb into the empty cage on the patrolling Manservant’s back in Undead Settlement and speak with Holy Knight Hodrick. Late route: Assist Sirris against Hodrick in Pit of Hollows.',
    mechanics: [
      'Purple White-Sign phantoms can attack enemies AND the host, but cannot enter boss fog walls.',
      'Vertebra Shackles can be farmed offline from red-eyed Carthus Swordsman skeletons near the Catacombs of Carthus bonfire.',
    ],
    rewards: [
      { rank: 1, offeringsRequired: 10, rewardName: 'Bloodlust', rewardRoute: '/weapons/bloodlust' },
      { rank: 2, offeringsRequired: 30, rewardName: 'Warmth', rewardRoute: '/spells/warmth' },
    ],
  },
  {
    id: 'cov-watchdogs-of-farron',
    slug: 'watchdogs-of-farron',
    name: 'Watchdogs of Farron',
    dlc: 'base',
    leader: 'Old Wolf of Farron',
    altarLocation: 'Farron Keep (Old Wolf of Farron Bonfire)',
    offeringItem: "Wolf's Blood Swordgrass",
    summary: 'Territorial defense covenant that automatically summons members to repel trespassers in Road of Sacrifices and Farron Keep.',
    howToJoin: 'Climb the tall stone ladder in Farron Keep swamp and pray to the Old Wolf of Farron.',
    mechanics: [
      'Automatically invades embered players traversing Crucifixion Woods / Farron Keep.',
      'Offline farming: The three Ghru right outside the Keep Ruins bonfire are the fastest Wolf’s Blood Swordgrass farm.',
    ],
    rewards: [
      { rank: 1, offeringsRequired: 10, rewardName: 'Old Wolf Curved Sword', rewardRoute: '/weapons/old-wolf-curved-sword' },
      { rank: 2, offeringsRequired: 30, rewardName: 'Wolf Ring & Wolf Knight’s Greatshield', rewardRoute: '/rings/wolf-ring' },
    ],
  },
  {
    id: 'cov-aldrich-faithful',
    slug: 'aldrich-faithful',
    name: 'Aldrich Faithful',
    dlc: 'base',
    leader: 'Archdeacon McDonnell',
    altarLocation: 'Irithyll of the Boreal Valley (Water Reserve)',
    offeringItem: 'Human Dregs',
    summary: 'Territorial invasion covenant guarding the stretch between Pontiff Sulyvahn’s courtyard and Anor Londo.',
    howToJoin: 'Strike the illusory wall in the tower past Pontiff’s Giant Courtyard, climb down the long ladder, defeat both Sulyvahn’s Beasts, and pray to Archdeacon McDonnell.',
    mechanics: [
      'Auto-invades players passing through Irithyll’s upper courtyard and Silver Knight buttresses.',
      'Offline farming: Deacons right outside Aldrich’s bonfire / Water Reserve drop Human Dregs rapidly.',
    ],
    rewards: [
      { rank: 1, offeringsRequired: 10, rewardName: 'Great Deep Soul', rewardRoute: '/spells/great-deep-soul' },
      { rank: 2, offeringsRequired: 30, rewardName: "Archdeacon's Great Staff", rewardRoute: '/weapons/archdeacons-great-staff' },
    ],
  },
  {
    id: 'cov-spears-of-the-church',
    slug: 'spears-of-the-church',
    name: 'Spears of the Church',
    dlc: 'trc',
    leader: 'Monument of the King’s Decree',
    altarLocation: 'The Ringed City (Before Church of Filianore)',
    offeringItem: "Filianore's Spear Ornament",
    summary: 'Ringed City boss-invasion covenant that summons you directly as the living boss inside the Church of Filianore encounter.',
    howToJoin: 'Defeat Darkeater Midir in The Ringed City to obtain the Spears of the Church insignia, and turn in ornaments at the altar outside the Church of Filianore.',
    mechanics: [
      'As the Spear boss, you cannot drink regular Estus, but receive scaling poise/absorption per opposing phantom, passive Homing Soulmass, and access to Ritual/Divine Spear Fragments.',
      'Reinstating the King’s Decree at the Purging Monument lets you replay the Halflight boss fight to earn Spear Ornaments offline.',
    ],
    rewards: [
      { rank: 1, offeringsRequired: 10, rewardName: 'Young Grass Dew (strengthens Spear stats)' },
      { rank: 2, offeringsRequired: 30, rewardName: 'Divine Spear Fragment (upgraded Spear boss item)' },
    ],
  },
];

export const LORE_MECHANICS_DATA: LoreMechanicsEntry[] = [
  {
    id: 'lore-soft-caps-and-scaling',
    slug: 'soft-caps-and-scaling',
    name: 'Soft Caps & Scaling',
    kind: 'formula',
    dlc: 'base',
    summary: 'Patch 1.15.2 CalcCorrectGraph breakpoints for Vigor, Attunement, Endurance, Strength, Dexterity, Intelligence, Faith, and Luck.',
    sections: [
      {
        id: 'attribute-soft-caps',
        heading: 'Soft Caps',
        paragraphs: [
          'Dark Souls III uses piecewise polynomial curves (CalcCorrectGraph) to map stats into HP, FP, Stamina, weapon scaling, and spell buff. Investing past a soft cap still yields returns, but at sharply reduced efficiency per Soul Level.',
        ],
        table: {
          caption: 'Verified DS3 1.15.2 Attribute Soft Caps (Unembered, no rings)',
          headers: ['Stat', 'Early Cap', 'Primary Soft Cap', 'Late / Heavy Cap', 'Notes'],
          rows: [
            ['Vigor (HP)', '27 (1,000 HP)', '40 (1,213 HP)', '49–50 (1,300 HP)', 'Embered adds +30% HP on top of base'],
            ['Attunement (FP / Slots)', '18 (3 slots)', '24 / 30 (4–5 slots)', '35 (280 FP)', 'Slots at 10, 14, 18, 24, 30, 40, 50, 60, 80, 99'],
            ['Endurance (Stamina)', '20 (112)', '40 (160)', '99 (170)', '40→99 gives only +10 total stamina'],
            ['Vitality (Equip Load)', '-', 'None (linear)', '99 (+1.0/lvl)', 'Base 40 + 1.0 Equip Load per point; boosts Physical Def'],
            ['Strength (Physical)', '27 (40 when 2H)', '40', '66 (99 when 2H)', 'Two-handing multiplies STR × 1.5 (not for paired weapons)'],
            ['Dexterity (Physical)', '40', '60 (Sharp dips 40→60)', '80 (Sharp surges 60→80)', 'Sharp infusion accelerates again between 60 and 80 DEX'],
            ['INT / FTH (Elemental Weapons)', '30 (Dark/Chaos)', '40 (Crystal/Ltn)', '60', 'Dark/Chaos weapon scaling peaks strongly at 30/30'],
            ['INT / FTH (Spell Buff)', '40 (Pyro 40/40)', '60 (Sorcery/Miracle)', '60', 'Court Sorcerer Staff & Yorshka’s Chime peak at 60'],
            ['Luck (Bleed/Hollow)', '30', '40', '50', 'Hollow +10 weapons grant +5 Luck each while Hollowed (15+)'],
          ],
        },
      },
      {
        id: 'scaling-grade-math',
        heading: 'Scaling Grades',
        paragraphs: [
          'Every weapon infusion stores a raw scaling coefficient multiplied by the upgrade table’s scalingRate (stored as 32-bit floats). The letter shown in-game is determined directly from that product.',
        ],
        formula: 'EffectiveScaling = f32(BaseCoeff) × f32(ReinforceScalingRate)\nS ≥ 141  |  A ≥ 101  |  B ≥ 81  |  C ≥ 51  |  D ≥ 21  |  E > 0\n\nAR(type) = floor( BaseDmg × AtkRate × (1 + Σ (EffectiveScaling/100 × CalcCorrect(stat)/100)) )',
        bullets: [
          'If a required stat that scales a damage type is unmet, scaling is dropped and base damage for that type suffers a 0.6× (40%) penalty.',
          'Two-handing a non-paired weapon counts floor(STR × 1.5), capped at 99, for BOTH requirements and scaling.',
        ],
      },
    ],
  },
  {
    id: 'lore-infusions-and-buffs',
    slug: 'infusions-and-buffs',
    name: 'Infusions & Buffs',
    kind: 'formula',
    dlc: 'base',
    summary: 'Complete guide to all 15 infusions, required Blacksmith Coals, buffability rules, and elemental split-damage tradeoffs.',
    sections: [
      {
        id: 'infusion-table',
        heading: 'Infusions',
        paragraphs: [
          'Infusions transform a weapon’s base damage, scaling curves, and buff compatibility at Blacksmith Andre. Only standard Titanite weapons (and select unique weapons) can be infused.',
        ],
        table: {
          caption: 'DS3 Weapon Infusions (Standard +10 scaling behavior, patch 1.15.2)',
          headers: ['Infusion', 'Coal Required', 'Scaling Focus', 'Buffable?', 'Best Use Case'],
          rows: [
            ['Heavy', 'Farron Coal', 'STR (removes DEX)', 'Yes', 'Pure Strength builds (especially 2-handed 40–66 STR)'],
            ['Sharp', 'Farron Coal', 'DEX (reduces STR)', 'Yes', 'Pure Dexterity builds (40 or 70–80 DEX)'],
            ['Refined', 'None', 'STR + DEX balanced', 'Yes', 'Quality builds (40 STR / 40 DEX)'],
            ['Raw', 'None', 'Removes all scaling', 'Yes', 'Early game / SL1 / pure caster melee sidearm + resin'],
            ['Crystal', 'Sage’s Coal', 'Magic + INT', 'No', 'Pure Intelligence builds (40–60 INT)'],
            ['Simple', 'Giant’s Coal', 'Magic + INT + FP regen', 'No', 'Off-hand Caestus/shield for passive FP regen (+1 FP/3s at +10)'],
            ['Fire', 'None', 'Flat Phys + Fire (no scaling)', 'No', 'Early game vs Fire-weak bosses (Pus of Man, Dogs, Greatwood)'],
            ['Chaos', 'Giant’s Coal', 'Fire + INT/FTH (30/30)', 'No', 'Pyromancer / Dark builds; highest riposte crit multiplier'],
            ['Lightning', 'Giant’s Coal', 'Lightning + FTH', 'No', 'Pure Faith builds (40–60 FTH)'],
            ['Blessed', 'Sage’s Coal', 'Phys + FTH + HP regen', 'No', 'Off-hand HP regen (+2 HP/1.5s at +10); lethal on innate-Lightning weapons'],
            ['Deep', 'Sage’s Coal', 'Flat Phys + Dark (no scaling)', 'No', 'Early game vs Vordt / Dancer without investing INT/FTH'],
            ['Dark', 'Profaned Coal', 'Dark + INT/FTH (30/30)', 'No', 'Meta PvP/PvE chip damage; scales identically to Chaos'],
            ['Blood', 'Profaned Coal', 'Boosts Bleed buildup', 'No', 'Fast Bleed procs vs high-HP bosses (Friede, Demon Prince)'],
            ['Poison', 'Farron Coal', 'Boosts Poison buildup', 'No', 'Triggering steady DoT on Gael or high-HP targets'],
            ['Hollow', 'Profaned Coal', 'Adds Luck scaling +5 Luck', 'Yes', 'High-SL Luck builds (40/40/40) while Hollowing ≥ 15'],
          ],
        },
      },
      {
        id: 'split-damage',
        heading: 'Split Damage',
        paragraphs: [
          'Because DS3’s flat Defense formula checks each damage type separately against the target’s Defense before applying percentage Absorption, a 500 AR split weapon (250 Phys + 250 Fire) loses more damage to flat defense than a 500 AR pure Physical weapon unless the enemy is weak to that element or total AR is high (600+).',
        ],
      },
    ],
  },
  {
    id: 'lore-poise-and-hyper-armor',
    slug: 'poise-and-hyper-armor',
    name: 'Poise',
    kind: 'mechanics',
    dlc: 'base',
    summary: 'How active poise (hyper armor) works during heavy weapon swings, poise health resets, and PvE/PvP breakpoints.',
    sections: [
      {
        id: 'how-poise-works',
        heading: 'Overview',
        paragraphs: [
          'Unlike Dark Souls 1, Dark Souls III does NOT provide passive standing poise. Instead, Poise activates ONLY during specific attack frames ("Hyper Armor frames") of heavier weapon classes: Greatswords (2H), Curved Greatswords, Ultra Greatswords, Greataxes, Great Hammers, Halberds (2H), and selected Weapon Arts (Perseverance, Stomp, Unfaltering Prayer).',
          'Armor poise combines multiplicatively using each piece’s poiseRate, just like absorption:',
        ],
        formula: 'TotalPoise = (1 − ∏(poiseRate_piece)) × 100\nPoiseHealth_new = min(100, PoiseHealth_current)  // resets to 80% on each new swing start',
        bullets: [
          'Every weapon attack deals a fixed amount of Poise Damage modified by your Armor Poise percentage.',
          'Each time you initiate a Hyper Armor swing, your hidden Poise Health resets to 80% of max (or stays higher if already above 80%).',
          'Perseverance (Black Knight Sword, Mace, Caestus) grants near-infinite poise and 50% damage reduction for ~3–5 seconds.',
        ],
      },
      {
        id: 'poise-breakpoints',
        heading: 'Thresholds',
        paragraphs: ['Approximate total Armor Poise needed to trade cleanly through common hits without staggering:'],
        table: {
          caption: 'Common Hyper Armor Poise Thresholds (Full poise health, 2H R1 trades)',
          headers: ['Your Weapon (2H R1)', 'Incoming Attack to Tank', 'Approx. Poise Needed'],
          rows: [
            ['Greatsword (Claymore)', '1H Straight Sword / Curved Sword R1', '14.1+ (one hit) / 31.8+ (infinite)'],
            ['Greatsword (Claymore)', '2H Greatsword R1 (single trade)', '37.6+'],
            ['Ultra Greatsword / Greataxe', '2H Greatsword R1 (infinite)', '34.1+'],
            ['Ultra Greatsword / Greataxe', '2H Ultra Greatsword R1 (single trade)', '40.0+'],
            ['Great Hammer (Ledo’s / Vordt’s)', '2H Ultra Greatsword R1 (infinite)', '35.5+'],
          ],
        },
      },
    ],
  },
  {
    id: 'lore-equip-load-and-rolls',
    slug: 'equip-load-and-rolls',
    name: 'Equip Load & Rolls',
    kind: 'mechanics',
    dlc: 'base',
    summary: 'Exact roll invincibility frames (i-frames), distance tiers, and stamina recovery penalties across 30%, 70%, and 100% equip ratios.',
    sections: [
      {
        id: 'roll-tiers',
        heading: 'Roll Tiers',
        paragraphs: [
          'Equip Load percentage equals (Total Equipped Weight / Max Equip Load) × 100. Fast Roll (<=30%) and Medium Roll (<=70%) have the same 13 invincibility frames. Fast Roll covers more distance, while Medium Roll is the standard target for most builds.',
        ],
        table: {
          caption: 'DS3 Roll & Movement Breakpoints (60 FPS frame counts)',
          headers: ['Equip Load %', 'Roll Tier', 'I-Frames (60fps)', 'Stamina Regen', 'Notes'],
          rows: [
            ['0.0% – 30.0%', 'Fast Roll', '13 frames (1–13)', '45/sec (100%)', 'Longest roll distance; same i-frames as Mid Roll'],
            ['30.1% – 70.0%', 'Medium Roll', '13 frames (1–13)', '45/sec (100%)', 'Optimal standard tier; always stay at or below 70.0%'],
            ['70.1% – 100.0%', 'Fat Roll', '12 frames (1–12)', '35/sec (−22%)', 'Short distance and slow recovery; stay at or below 70.0%'],
            ['> 100.0%', 'Overencumbered', 'Cannot roll/sprint', '35/sec (−22%)', 'Walking only; cannot backstep or jump'],
          ],
        },
        bullets: [
          'Carthus Bloodring adds +4 i-frames (13 → 17 frames) at the cost of −30% absorption.',
          'Quickstep Weapon Art (Daggers, Thrall Axe) ignores deep swamp slowdown and grants rapid i-frames even while overweight (requires FP).',
        ],
      },
    ],
  },
  {
    id: 'lore-defense-and-absorption',
    slug: 'defense-and-absorption',
    name: 'Defense & Absorption',
    kind: 'formula',
    dlc: 'base',
    summary: 'Two-stage damage reduction formula: flat defense followed by multiplicative armor and ring absorption.',
    sections: [
      {
        id: 'two-stage-formula',
        heading: 'Formula',
        paragraphs: [
          'Every incoming hit passes through two distinct filters: first your flat Defense (derived from Soul Level + specific stats, penalized if any of the four armor slots is left empty), and second your percentage Absorption (from armor, rings, and buffs).',
        ],
        formula: 'Ratio = Attack / Defense\nIf Ratio < 0.125:  PostDef = 0.10 × Attack\nIf Ratio < 1.0:    PostDef = (19.2/49 × (Ratio − 0.125)² + 0.10) × Attack\nIf Ratio < 2.5:    PostDef = (−0.4/3 × (Ratio − 2.5)² + 0.70) × Attack\nIf Ratio < 8.0:    PostDef = (−0.8/121 × (Ratio − 8.0)² + 0.90) × Attack\nIf Ratio ≥ 8.0:    PostDef = 0.90 × Attack\n\nFinalDamage = PostDef × (1 − Absorption / 100)',
        bullets: [
          'NEVER leave an armor slot completely empty! Leaving even one slot bare cuts your flat Defense sharply (wearing even rags in all 4 slots restores 100% of flat Defense).',
          'Armor Absorption stacks multiplicatively: 1 − (1−head)(1−chest)(1−hands)(1−legs).',
        ],
      },
    ],
  },
  {
    id: 'lore-status-buildup',
    slug: 'status-buildup',
    name: 'Status Effects',
    kind: 'mechanics',
    dlc: 'base',
    summary: 'Proc damage, duration, Frostbite fire reset, and Luck scaling for Bleed, Poison, Frost, and Curse.',
    sections: [
      {
        id: 'status-comparison',
        heading: 'Overview',
        paragraphs: [
          'Auxiliary statuses fill an invisible resistance bar on each hit (even through partial blocks). Once buildup exceeds the target’s resistance, the status triggers immediately.',
        ],
        table: {
          caption: 'DS3 Status Effects Summary (PvE patch 1.15.2)',
          headers: ['Status', 'Effect on Proc', 'Scales with Luck?', 'Key Counter / Tip'],
          rows: [
            ['Bleed', 'Instant burst: 15% Max HP + flat (50–200 by source)', 'Yes (weapons/resins)', 'Red Moss Clump; lethal vs Demon Prince, Ariandel, Crystal Sage'],
            ['Poison / Toxic', 'Steady HP drain (90–180s); Storyteller’s Staff scales with Max HP', 'Yes (Poison weapons)', 'Purple / Blooming Purple Moss; Storyteller’s Staff shreds Slave Knight Gael'],
            ['Frostbite', 'Instant burst (7–11% Max HP + flat) + −20% Absorption + −15 Stamina/s for 30s', 'No (fixed buildup)', 'Any Fire hit (even a Torch or Firebomb) instantly resets Frostbite so it can proc again immediately!'],
            ['Curse', 'Instant death when gauge fills (Basilisks, Deacons, Grand Archives books)', 'No', 'Purging Stone; dip head in Grand Archives wax for book-hand immunity'],
          ],
        },
      },
    ],
  },
  {
    id: 'lore-ng-plus-scaling',
    slug: 'ng-plus-scaling',
    name: 'NG+ Scaling',
    kind: 'mechanics',
    dlc: 'base',
    summary: 'Enemy HP, damage, soul yields, +1/+2 rings, and item reset rules from NG+ through NG+7.',
    sections: [
      {
        id: 'ng-cycles',
        heading: 'Multipliers',
        paragraphs: [
          'After defeating Soul of Cinder, you can decline starting NG+ immediately and begin it later from the Firelink Shrine bonfire. Enemy HP, damage, and soul multipliers scale up to NG+7 (8th playthrough), then stop increasing.',
        ],
        table: {
          caption: 'Approximate Solo NG+ Multipliers and Cycle Unlocks (relative to NG = 1.0x)',
          headers: ['Cycle', 'Early Boss HP', 'Late Boss HP', 'Soul Yield', 'Additions'],
          rows: [
            ['NG (1st playthrough)', '1.0x', '1.0x', '1.0x', 'All Base + DLC (+3 Ringed City rings available in NG)'],
            ['NG+ (2nd playthrough)', '~2.5–3.3x', '~1.27–1.40x', '2.0x–5.0x', '+1 Rings spawn in Base Game; Twin Princes’ Greatsword possible'],
            ['NG++ (3rd playthrough)', '~2.8–3.6x', '~1.40–1.55x', '2.2x–5.5x', '+2 Rings and Life Ring +3 spawn in Base Game'],
            ['NG+7 (8th playthrough)', 'Cap (~4.2x)', 'Cap (~1.85x)', 'Cap (~2.75x late)', 'Maximum scaling cap reached'],
          ],
        },
        bullets: [
          'Kept on NG+: Levels, weapons, armor, rings, spells, Estus upgrades, Titanite, Covenant ranks, Hollowing.',
          'Reset on NG+: Key Items, Blacksmith Coals, Umbral Ashes, Scrolls/Tomes, NPC questlines, Dark Sigils (cleared automatically), Bonfires.',
        ],
      },
    ],
  },
  {
    id: 'lore-age-of-fire-and-lords',
    slug: 'age-of-fire-and-lords',
    name: 'Base Game Lore',
    kind: 'lore',
    dlc: 'base',
    summary: 'Summary of the First Flame, the Unkindled, the Lords of Cinder, and the three base-game endings.',
    sections: [
      {
        id: 'converging-lands',
        heading: 'Summary',
        paragraphs: [
          'Long after Gwyn linked the First Flame, the fire is fading again. Prince Lothric was raised by King Oceiros to link the Flame, but he refused and stayed at the top of Lothric Castle.',
          'The Bell of Awakening rang to revive four former Lords of Cinder: the Abyss Watchers, Yhorm the Giant, Aldrich, and Ludleth of Courland. Only Ludleth returned to his throne. Because the others left their seats, the bell raised the Unkindled (undead who previously failed to link the Flame) to bring them back.',
        ],
      },
      {
        id: 'three-endings',
        heading: 'Endings',
        paragraphs: [
          'Each ending resolves the cycle differently based on choices made across Lothric:',
        ],
        bullets: [
          'To Link the First Flame: The Unkindled inherits the dying ember, barely sustaining a fading flame that no longer erupts as fiercely as in Gwyn’s era.',
          'The End of Fire: Guided by the Eyes of a Fire Keeper from Untended Graves, the Fire Keeper gently extinguishes the Flame, ushering in an Age of Dark with the promise of tiny embers dancing again far in the future.',
          'The Usurpation of Fire: Orchestrated by Yuria of Londor and the Sable Church, the Unkindled absorbs 8 Dark Sigils and wrests the First Flame into themselves to become the Lord of Hollows.',
        ],
      },
    ],
  },
  {
    id: 'lore-ashes-of-ariandel',
    slug: 'lore-ashes-of-ariandel',
    name: 'Ashes of Ariandel Lore',
    kind: 'lore',
    dlc: 'aoa',
    summary: 'Summary of Sister Friede, Father Ariandel, the Painter, and Slave Knight Gael in the Painted World.',
    sections: [
      {
        id: 'rot-and-flame',
        heading: 'Summary',
        paragraphs: [
          'Painted Worlds slowly rot over time and must be burned so a new painting can replace them. Father Ariandel kept the old painting intact using his own blood, while Sister Friede (formerly Elfriede of the Sable Church) convinced him to suppress the fire.',
          'The young Painter waited in the attic of Ariandel Chapel while Slave Knight Gael brought another Unkindled into the painting. After Friede is defeated and the fire is restored, the Painter still needs one pigment to begin the next canvas: the Dark Soul of Man.',
        ],
      },
    ],
  },
  {
    id: 'lore-the-ringed-city',
    slug: 'lore-the-ringed-city',
    name: 'The Ringed City Lore',
    kind: 'lore',
    dlc: 'trc',
    summary: 'Summary of the Pygmy Lords, Princess Filianore, and Slave Knight Gael in The Ringed City.',
    sections: [
      {
        id: 'gilded-prison',
        heading: 'Summary',
        paragraphs: [
          'Fearing the boundless power of the Dark Soul wielded by the Ringed Knights during the dragon war, Gwyn gifted the Pygmy Lords a walled city at the edge of the world and left his youngest daughter Filianore there in endless sleep. Her slumber held the Ringed City suspended in stasis, sealing the Dark away from the collapsing world.',
          'When the Unkindled breaks Filianore’s egg, the stasis ends and the city collapses into ash. Slave Knight Gael, who consumed the dried blood of the Pygmy Lords to restore the Dark Soul as usable pigment, fights you in Filianore’s Rest. Defeating him yields the Blood of the Dark Soul, which you can bring back to the Painter in Ariandel Chapel.',
        ],
      },
    ],
  },
];
