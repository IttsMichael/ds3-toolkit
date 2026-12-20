import type {
  ArmorEntry,
  CovenantEntry,
  ItemEntry,
  RingEntry,
  ShieldEntry,
  SpellEntry,
  WeaponEntry,
} from '../types/wiki';
import { handleLinkClick, withBase } from '../lib/router';
import { AutoLinkText } from '../components/AutoLinkText';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { CopyLinkButton, DlcBadge, Infobox, type InfoboxRow } from '../components/Infobox';
import { TocSidebar, type TocItem } from '../components/TocSidebar';
import { UpgradeTable } from '../components/UpgradeTable';
import { PrevNextBar, type PrevNextNav } from './WorldDetailPages';

/* ==================== WEAPON DETAIL ==================== */
export function WeaponDetail({
  weapon,
  onToc,
  nav,
}: {
  weapon: WeaponEntry;
  onToc: (items: TocItem[]) => void;
  nav?: PrevNextNav;
}) {
  const toc: TocItem[] = [
    { id: 'overview', label: 'Weapon Art' },
    { id: 'upgrades', label: 'Upgrades' },
    { id: 'location', label: 'Location' },
  ];
  onToc(toc);

  const infoRows: InfoboxRow[] = [
    { label: 'Class', value: weapon.weaponType },
    { label: 'Damage Type', value: weapon.physType },
    { label: 'Weight', value: weapon.weight.toFixed(1) },
    {
      label: 'Requirements',
      value: `STR ${weapon.requirements.str} · DEX ${weapon.requirements.dex} · INT ${weapon.requirements.int} · FTH ${weapon.requirements.fth}`,
    },
    { label: 'Max Upgrade', value: weapon.maxUpgrade ? `+${weapon.maxUpgrade} (${weapon.upgradeMaterial})` : 'None' },
    { label: 'Infusable', value: weapon.infusable ? 'Yes' : 'No' },
    { label: 'Buffable', value: weapon.buffable ? 'Yes' : 'No' },
    { label: 'Weapon Art', value: weapon.weaponArt },
    ...(weapon.paired ? [{ label: 'Paired', value: 'Yes (no 1.5× 2H STR bonus)' }] : []),
    ...(weapon.casts.length > 0 ? [{ label: 'Catalyst', value: weapon.casts.join(', ') }] : []),
  ];

  return (
    <div class="reveal">
      <Breadcrumbs items={[{ label: 'Weapons', href: '/weapons' }, { label: weapon.name }]} />

      <div class="article-layout">
        <article class="article-main">
          <div class="article-header">
            <div class="article-title-row">
              <h1 class="article-title">{weapon.name}</h1>
              <CopyLinkButton />
            </div>
            <div class="article-meta-row">
              <DlcBadge dlc={weapon.dlc} />
              <span class="tag">{weapon.weaponType}</span>
              <span class="tag">{weapon.physType}</span>
              {weapon.infusable && <span class="tag tag-accent">Infusable</span>}
            </div>
            <p class="article-lead">
              <AutoLinkText text={weapon.summary} />
            </p>
          </div>

          <section id="overview" class="wiki-section">
            <h2>Weapon Art</h2>
            <p>
              <strong>{weapon.weaponArt}</strong>
              {weapon.weaponArtEffect ? (
                <>
                  : <AutoLinkText text={weapon.weaponArtEffect} />
                </>
              ) : null}
            </p>
          </section>

          <section id="upgrades" class="wiki-section">
            <h2>Upgrades</h2>
            <UpgradeTable weapon={weapon} />
          </section>

          <section id="location" class="wiki-section">
            <h2>Location</h2>
            <p><AutoLinkText text={weapon.location} /></p>
          </section>

          <PrevNextBar nav={nav} />
        </article>

        <div class="article-rail">
          <Infobox title={weapon.name} dlc={weapon.dlc} rows={infoRows} />
          <TocSidebar items={toc} />
        </div>
      </div>
    </div>
  );
}

/* ==================== SHIELD DETAIL ==================== */
export function ShieldDetail({
  shield,
  onToc,
  nav,
}: {
  shield: ShieldEntry;
  onToc: (items: TocItem[]) => void;
  nav?: PrevNextNav;
}) {
  const toc: TocItem[] = [
    { id: 'guard', label: 'Guard Stats' },
    { id: 'location', label: 'Location' },
  ];
  onToc(toc);

  const infoRows: InfoboxRow[] = [
    { label: 'Class', value: shield.shieldClass },
    { label: 'Weight', value: shield.weight.toFixed(1) },
    {
      label: 'Requirements',
      value: `STR ${shield.requirements.str} · DEX ${shield.requirements.dex} · INT ${shield.requirements.int} · FTH ${shield.requirements.fth}`,
    },
    { label: 'Stability', value: `${shield.stabilityBase} → ${shield.stabilityMax} (+${shield.maxUpgrade})` },
    { label: 'Upgrade', value: `${shield.upgradeMaterial} (+${shield.maxUpgrade})` },
    { label: 'Infusable', value: shield.infusable ? 'Yes' : 'No' },
    { label: 'Skill', value: shield.weaponArt },
  ];

  return (
    <div class="reveal">
      <Breadcrumbs items={[{ label: 'Shields', href: '/shields' }, { label: shield.name }]} />

      <div class="article-layout">
        <article class="article-main">
          <div class="article-header">
            <div class="article-title-row">
              <h1 class="article-title">{shield.name}</h1>
              <CopyLinkButton />
            </div>
            <div class="article-meta-row">
              <DlcBadge dlc={shield.dlc} />
              <span class="tag">{shield.shieldClass}</span>
              <span class="tag">{shield.weaponArt}</span>
            </div>
            <p class="article-lead">
              <AutoLinkText text={shield.summary} />
            </p>
          </div>

          <section id="guard" class="wiki-section">
            <h2>Guard Stats</h2>
            <div class="table-meta">
              <span>Guard absorption (%) at +0 (Uninfused). Stability scales from +0 to +{shield.maxUpgrade} ({shield.upgradeMaterial}).</span>
            </div>
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th class="num">Physical</th>
                    <th class="num">Magic</th>
                    <th class="num">Fire</th>
                    <th class="num">Lightning</th>
                    <th class="num">Dark</th>
                    <th class="num">Stability (+0 → +{shield.maxUpgrade})</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td class="num">{shield.guardAbsorption.physical.toFixed(1)}%</td>
                    <td class="num">{shield.guardAbsorption.magic.toFixed(1)}%</td>
                    <td class="num">{shield.guardAbsorption.fire.toFixed(1)}%</td>
                    <td class="num">{shield.guardAbsorption.lightning.toFixed(1)}%</td>
                    <td class="num">{shield.guardAbsorption.dark.toFixed(1)}%</td>
                    <td class="num" style={{ color: 'var(--accent)', fontWeight: 600 }}>
                      {shield.stabilityBase} → {shield.stabilityMax}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section id="location" class="wiki-section">
            <h2>Location</h2>
            <p><AutoLinkText text={shield.location} /></p>
          </section>

          <PrevNextBar nav={nav} />
        </article>

        <div class="article-rail">
          <Infobox title={shield.name} dlc={shield.dlc} rows={infoRows} />
          <TocSidebar items={toc} />
        </div>
      </div>
    </div>
  );
}

/* ==================== ARMOR DETAIL ==================== */
export function ArmorDetail({
  piece,
  allArmor,
  onToc,
  nav,
}: {
  piece: ArmorEntry;
  allArmor: ArmorEntry[];
  onToc: (items: TocItem[]) => void;
  nav?: PrevNextNav;
}) {
  const setPieces = allArmor.filter((a) => a.setName === piece.setName);
  const toc: TocItem[] = [
    { id: 'defenses', label: 'Absorption' },
    ...(setPieces.length > 1 ? [{ id: 'set', label: 'Set Pieces' }] : []),
    { id: 'location', label: 'Location' },
  ];
  onToc(toc);

  const infoRows: InfoboxRow[] = [
    { label: 'Slot', value: piece.slot[0].toUpperCase() + piece.slot.slice(1) },
    { label: 'Set', value: piece.setName },
    { label: 'Weight', value: piece.weight.toFixed(1) },
    { label: 'Poise', value: piece.poise.toFixed(2) },
    { label: 'Durability', value: String(piece.durability) },
    ...(piece.specialEffect ? [{ label: 'Special Effect', value: piece.specialEffect }] : []),
  ];

  return (
    <div class="reveal">
      <Breadcrumbs items={[{ label: 'Armor', href: '/armor' }, { label: piece.name }]} />

      <div class="article-layout">
        <article class="article-main">
          <div class="article-header">
            <div class="article-title-row">
              <h1 class="article-title">{piece.name}</h1>
              <CopyLinkButton />
            </div>
            <div class="article-meta-row">
              <DlcBadge dlc={piece.dlc} />
              <span class="tag">{piece.slot[0].toUpperCase() + piece.slot.slice(1)}</span>
              <span class="tag">{piece.setName}</span>
            </div>
          </div>

          <section id="defenses" class="wiki-section">
            <h2>Absorption</h2>
            <div class="table-meta">
              <span>Single-piece menu absorption (%) from patch 1.15.2. Combines multiplicatively with the other 3 armor slots.</span>
            </div>
            <div class="table-wrap" style={{ marginBottom: '16px' }}>
              <table class="data-table">
                <thead>
                  <tr>
                    <th class="num">Phys</th>
                    <th class="num">Strike</th>
                    <th class="num">Slash</th>
                    <th class="num">Thrust</th>
                    <th class="num">Magic</th>
                    <th class="num">Fire</th>
                    <th class="num">Ltn</th>
                    <th class="num">Dark</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td class="num">{piece.absorption.physical.toFixed(1)}</td>
                    <td class="num">{piece.absorption.strike.toFixed(1)}</td>
                    <td class="num">{piece.absorption.slash.toFixed(1)}</td>
                    <td class="num">{piece.absorption.thrust.toFixed(1)}</td>
                    <td class="num">{piece.absorption.magic.toFixed(1)}</td>
                    <td class="num">{piece.absorption.fire.toFixed(1)}</td>
                    <td class="num">{piece.absorption.lightning.toFixed(1)}</td>
                    <td class="num">{piece.absorption.dark.toFixed(1)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3>Resistances</h3>
            <div class="table-meta">
              <span>Status resistances are flat additive values across 4 slots. Poise combines multiplicatively with other armor pieces.</span>
            </div>
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th class="num">Bleed</th>
                    <th class="num">Poison</th>
                    <th class="num">Frost</th>
                    <th class="num">Curse</th>
                    <th class="num">Poise</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td class="num">{piece.resist.bleed}</td>
                    <td class="num">{piece.resist.poison}</td>
                    <td class="num">{piece.resist.frost}</td>
                    <td class="num">{piece.resist.curse}</td>
                    <td class="num" style={{ color: 'var(--accent)', fontWeight: 600 }}>{piece.poise.toFixed(2)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {setPieces.length > 1 && (
            <section id="set" class="wiki-section">
              <h2>Set Pieces</h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {setPieces.map((p) => (
                  <a
                    key={p.slug}
                    href={withBase(`/armor/${p.slug}`)}
                    class={`btn btn-sm ${p.slug === piece.slug ? 'active' : 'btn-ghost'}`}
                    onClick={(e) => handleLinkClick(e, `/armor/${p.slug}`)}
                  >
                    {p.name} ({p.slot})
                  </a>
                ))}
              </div>
            </section>
          )}

          <section id="location" class="wiki-section">
            <h2>Location</h2>
            <p><AutoLinkText text={piece.location} /></p>
          </section>

          <PrevNextBar nav={nav} />
        </article>

        <div class="article-rail">
          <Infobox title={piece.name} dlc={piece.dlc} rows={infoRows} />
          <TocSidebar items={toc} />
        </div>
      </div>
    </div>
  );
}

/* ==================== ITEM DETAIL ==================== */
export function ItemDetail({
  item,
  onToc,
  nav,
}: {
  item: ItemEntry;
  onToc: (items: TocItem[]) => void;
  nav?: PrevNextNav;
}) {
  const toc: TocItem[] = [
    { id: 'effects', label: 'Effects' },
    { id: 'locations', label: 'Locations' },
  ];
  onToc(toc);

  const infoRows: InfoboxRow[] = [
    { label: 'Category', value: item.itemCategory },
    { label: 'Max Carry', value: item.maxCarry ? String(item.maxCarry) : 'Unlimited / Key' },
    { label: 'Weight', value: item.weight.toFixed(1) },
    ...(item.fpCost ? [{ label: 'FP Cost', value: String(item.fpCost) }] : []),
  ];

  return (
    <div class="reveal">
      <Breadcrumbs items={[{ label: 'Items & Consumables', href: '/items' }, { label: item.name }]} />

      <div class="article-layout">
        <article class="article-main">
          <div class="article-header">
            <div class="article-title-row">
              <h1 class="article-title">{item.name}</h1>
              <CopyLinkButton />
            </div>
            <div class="article-meta-row">
              <DlcBadge dlc={item.dlc} />
              <span class="tag">{item.itemCategory}</span>
            </div>
            <p class="article-lead"><AutoLinkText text={item.summary} /></p>
          </div>

          <section id="effects" class="wiki-section">
            <h2>Effects</h2>
            {item.effects.length > 0 && (
              <ul class="wiki-list">
                {item.effects.map((e, i) => (
                  <li key={i}><AutoLinkText text={e} /></li>
                ))}
              </ul>
            )}
            {item.uses.length > 0 && (
              <>
                <h3>Uses</h3>
                <ul class="wiki-list">
                  {item.uses.map((u, i) => (
                    <li key={i}><AutoLinkText text={u} /></li>
                  ))}
                </ul>
              </>
            )}
          </section>

          <section id="locations" class="wiki-section">
            <h2>Locations</h2>
            <ul class="wiki-list">
              {item.locations.map((loc, i) => (
                <li key={i}><AutoLinkText text={loc} /></li>
              ))}
            </ul>
          </section>

          <PrevNextBar nav={nav} />
        </article>

        <div class="article-rail">
          <Infobox title={item.name} dlc={item.dlc} rows={infoRows} />
          <TocSidebar items={toc} />
        </div>
      </div>
    </div>
  );
}

/* ==================== RING DETAIL ==================== */
export function RingDetail({
  ring,
  onToc,
  nav,
}: {
  ring: RingEntry;
  onToc: (items: TocItem[]) => void;
  nav?: PrevNextNav;
}) {
  const toc: TocItem[] = [
    { id: 'versions', label: 'Versions' },
    ...(ring.details ? [{ id: 'notes', label: 'Notes' }] : []),
  ];
  onToc(toc);

  const infoRows: InfoboxRow[] = [
    { label: 'Category', value: ring.ringCategory },
    { label: 'Versions', value: ring.versions.map((v) => v.label).join(', ') },
    { label: 'Weight', value: `${ring.versions[0]?.weight.toFixed(1) ?? '0.0'}` },
  ];

  return (
    <div class="reveal">
      <Breadcrumbs items={[{ label: 'Rings', href: '/rings' }, { label: ring.name }]} />

      <div class="article-layout">
        <article class="article-main">
          <div class="article-header">
            <div class="article-title-row">
              <h1 class="article-title">{ring.name}</h1>
              <CopyLinkButton />
            </div>
            <div class="article-meta-row">
              <DlcBadge dlc={ring.dlc} />
              <span class="tag">{ring.ringCategory}</span>
            </div>
            <p class="article-lead"><AutoLinkText text={ring.summary} /></p>
          </div>

          <section id="versions" class="wiki-section">
            <h2>Versions</h2>
            <div class="table-meta">
              <span>PvE values (patch 1.15.2). Cycle shows the earliest NG playthrough where each version spawns.</span>
            </div>
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Version</th>
                    <th>Cycle</th>
                    <th class="num">Weight</th>
                    <th>Effect</th>
                    <th>Location</th>
                  </tr>
                </thead>
                <tbody>
                  {ring.versions.map((v) => (
                    <tr key={v.level}>
                      <td style={{ fontWeight: 600, color: 'var(--accent)' }}>{v.label}</td>
                      <td><span class="tag">{v.ngCycle}</span></td>
                      <td class="num">{v.weight.toFixed(1)}</td>
                      <td><AutoLinkText text={v.effect} /></td>
                      <td><AutoLinkText text={v.location} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {ring.details && (
            <section id="notes" class="wiki-section">
              <h2>Notes</h2>
              <p><AutoLinkText text={ring.details} /></p>
            </section>
          )}

          <PrevNextBar nav={nav} />
        </article>

        <div class="article-rail">
          <Infobox title={ring.name} dlc={ring.dlc} rows={infoRows} />
          <TocSidebar items={toc} />
        </div>
      </div>
    </div>
  );
}

/* ==================== SPELL DETAIL ==================== */
export function SpellDetail({
  spell,
  onToc,
  nav,
}: {
  spell: SpellEntry;
  onToc: (items: TocItem[]) => void;
  nav?: PrevNextNav;
}) {
  const toc: TocItem[] = [
    { id: 'effect', label: 'Effect' },
    { id: 'location', label: 'Location' },
  ];
  onToc(toc);

  const schoolLabel = spell.school[0].toUpperCase() + spell.school.slice(1);
  const infoRows: InfoboxRow[] = [
    { label: 'School', value: schoolLabel },
    { label: 'FP Cost', value: String(spell.fpCost) },
    { label: 'Stamina', value: spell.staminaCost },
    { label: 'Slots', value: String(spell.slots) },
    { label: 'Requirements', value: `INT ${spell.requirements.int} · FTH ${spell.requirements.fth}` },
    ...(spell.damageType ? [{ label: 'Damage Type', value: spell.damageType }] : []),
  ];

  return (
    <div class="reveal">
      <Breadcrumbs items={[{ label: 'Spells', href: '/spells' }, { label: spell.name }]} />

      <div class="article-layout">
        <article class="article-main">
          <div class="article-header">
            <div class="article-title-row">
              <h1 class="article-title">{spell.name}</h1>
              <CopyLinkButton />
            </div>
            <div class="article-meta-row">
              <DlcBadge dlc={spell.dlc} />
              <span class="tag tag-accent">{schoolLabel}</span>
              <span class="tag">{spell.fpCost} FP</span>
              <span class="tag">{spell.slots} Slot{spell.slots > 1 ? 's' : ''}</span>
            </div>
            <p class="article-lead"><AutoLinkText text={spell.summary} /></p>
          </div>

          <section id="effect" class="wiki-section">
            <h2>Effect</h2>
            <p><AutoLinkText text={spell.effect} /></p>
            {spell.notes && <p class="dim"><AutoLinkText text={spell.notes} /></p>}
          </section>

          <section id="location" class="wiki-section">
            <h2>Location</h2>
            <p><AutoLinkText text={spell.location} /></p>
          </section>

          <PrevNextBar nav={nav} />
        </article>

        <div class="article-rail">
          <Infobox title={spell.name} dlc={spell.dlc} rows={infoRows} />
          <TocSidebar items={toc} />
        </div>
      </div>
    </div>
  );
}

/* ==================== COVENANT DETAIL ==================== */
export function CovenantDetail({
  covenant,
  onToc,
  nav,
}: {
  covenant: CovenantEntry;
  onToc: (items: TocItem[]) => void;
  nav?: PrevNextNav;
}) {
  const toc: TocItem[] = [
    { id: 'join', label: 'How to Join' },
    { id: 'mechanics', label: 'Mechanics' },
    { id: 'rewards', label: 'Rewards' },
  ];
  onToc(toc);

  const infoRows: InfoboxRow[] = [
    {
      label: 'Leader / Altar',
      value: covenant.leaderSlug ? (
        <a
          href={withBase(`/npcs/${covenant.leaderSlug}`)}
          onClick={(e) => handleLinkClick(e, `/npcs/${covenant.leaderSlug}`)}
        >
          {covenant.leader}
        </a>
      ) : (
        covenant.leader
      ),
    },
    { label: 'Location', value: covenant.altarLocation },
    { label: 'Offering', value: covenant.offeringItem },
  ];

  return (
    <div class="reveal">
      <Breadcrumbs items={[{ label: 'Covenants', href: '/covenants' }, { label: covenant.name }]} />

      <div class="article-layout">
        <article class="article-main">
          <div class="article-header">
            <div class="article-title-row">
              <h1 class="article-title">{covenant.name}</h1>
              <CopyLinkButton />
            </div>
            <div class="article-meta-row">
              <DlcBadge dlc={covenant.dlc} />
              <span class="tag">{covenant.offeringItem}</span>
            </div>
            <p class="article-lead"><AutoLinkText text={covenant.summary} /></p>
          </div>

          <section id="join" class="wiki-section">
            <h2>How to Join</h2>
            <p><AutoLinkText text={covenant.howToJoin} /></p>
          </section>

          <section id="mechanics" class="wiki-section">
            <h2>Mechanics</h2>
            <ul class="wiki-list">
              {covenant.mechanics.map((m, i) => (
                <li key={i}><AutoLinkText text={m} /></li>
              ))}
            </ul>
          </section>

          <section id="rewards" class="wiki-section">
            <h2>Rewards</h2>
            {covenant.rewards.length > 0 && (
              <div class="table-meta">
                <span>Offering counts are cumulative totals and carry over into NG+.</span>
              </div>
            )}
            {covenant.rewards.length === 0 ? (
              <p class="dim">This covenant does not have offering rank rewards.</p>
            ) : (
              <div class="table-wrap">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Rank</th>
                      <th class="num">Offerings ({covenant.offeringItem})</th>
                      <th>Reward</th>
                    </tr>
                  </thead>
                  <tbody>
                    {covenant.rewards.map((r) => (
                      <tr key={r.rank}>
                        <td style={{ fontWeight: 600, color: 'var(--accent)' }}>Rank {r.rank}</td>
                        <td class="num">{r.offeringsRequired}</td>
                        <td class="cell-name">
                          {r.rewardRoute ? (
                            <a
                              href={withBase(r.rewardRoute)}
                              onClick={(e) => handleLinkClick(e, r.rewardRoute!)}
                            >
                              {r.rewardName}
                            </a>
                          ) : (
                            <AutoLinkText text={r.rewardName} />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <PrevNextBar nav={nav} />
        </article>

        <div class="article-rail">
          <Infobox title={covenant.name} dlc={covenant.dlc} rows={infoRows} />
          <TocSidebar items={toc} />
        </div>
      </div>
    </div>
  );
}
