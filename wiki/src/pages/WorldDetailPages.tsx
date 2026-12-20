import { useState } from 'preact/hooks';
import type { AreaEntry, BossEntry, LoreMechanicsEntry, NpcEntry } from '../types/wiki';
import { handleLinkClick, withBase } from '../lib/router';
import { AutoLinkText } from '../components/AutoLinkText';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { CopyLinkButton, DlcBadge, Infobox, type InfoboxRow } from '../components/Infobox';
import { TocSidebar, type TocItem } from '../components/TocSidebar';
import { WeaknessBadges } from '../components/WeaknessBadges';
import { QuestFlowchart } from '../components/QuestFlowchart';
import { BonfireIcon, WarningIcon } from '../components/Icons';

export interface PrevNextNav {
  prev?: { label: string; href: string };
  next?: { label: string; href: string };
}

export function PrevNextBar({ nav }: { nav?: PrevNextNav }) {
  if (!nav?.prev && !nav?.next) return null;
  return (
    <nav
      aria-label="Adjacent pages"
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        gap: '12px',
        marginTop: '36px',
      }}
    >
      <div>
        {nav.prev && (
          <a
            href={withBase(nav.prev.href)}
            class="btn btn-sm btn-ghost"
            onClick={(e) => handleLinkClick(e, nav.prev!.href)}
            title="Shortcut: ["
          >
            ← {nav.prev.label}
          </a>
        )}
      </div>
      <div>
        {nav.next && (
          <a
            href={withBase(nav.next.href)}
            class="btn btn-sm btn-ghost"
            onClick={(e) => handleLinkClick(e, nav.next!.href)}
            title="Shortcut: ]"
          >
            {nav.next.label} →
          </a>
        )}
      </div>
    </nav>
  );
}

/* ==================== AREA DETAIL ==================== */
export function AreaDetail({
  area,
  onToc,
  nav,
}: {
  area: AreaEntry;
  onToc: (items: TocItem[]) => void;
  nav?: PrevNextNav;
}) {
  const toc: TocItem[] = [
    { id: 'bonfires', label: 'Bonfires' },
    { id: 'connections', label: 'Connections' },
    { id: 'walkthrough', label: 'Walkthrough' },
    { id: 'loot', label: 'Loot' },
    { id: 'inhabitants', label: 'Enemies & NPCs' },
  ];
  onToc(toc);

  const infoRows: InfoboxRow[] = [
    { label: 'Region', value: area.region },
    { label: 'Progression', value: area.optional ? 'Optional Area' : `Main Path (#${area.order})` },
    { label: 'Rec. Level', value: area.recommendedLevel },
    { label: 'Rec. Upgrade', value: area.recommendedUpgrade },
    { label: 'Bonfires', value: String(area.bonfires.length) },
    {
      label: 'Bosses',
      value:
        area.bosses.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {area.bosses.map((slug) => (
              <a
                key={slug}
                href={withBase(`/bosses/${slug}`)}
                onClick={(e) => handleLinkClick(e, `/bosses/${slug}`)}
              >
                {slug.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase())}
              </a>
            ))}
          </div>
        ) : (
          <span class="dim">None</span>
        ),
    },
  ];

  return (
    <div class="reveal">
      <Breadcrumbs items={[{ label: 'Areas & Walkthroughs', href: '/areas' }, { label: area.name }]} />

      <div class="article-layout">
        <article class="article-main">
          <div class="article-header">
            <div class="article-title-row">
              <h1 class="article-title">{area.name}</h1>
              <CopyLinkButton />
            </div>
            <div class="article-meta-row">
              <DlcBadge dlc={area.dlc} />
              <span class="tag">{area.region}</span>
              <span class="tag">{area.optional ? 'Optional' : 'Main Path'}</span>
            </div>
            <p class="article-lead">
              <AutoLinkText text={area.summary} />
            </p>
          </div>

          <section id="bonfires" class="wiki-section">
            <h2><span class="section-heading-left"><BonfireIcon size={17} /> Bonfires</span><span class="count">{area.bonfires.length}</span></h2>
            <ul class="wiki-list">
              {area.bonfires.map((b) => (
                <li key={b.name}>
                  <strong style={{ color: 'var(--accent)' }}>{b.name}</strong>
                  {b.notes && (
                    <span class="dim">
                      : <AutoLinkText text={b.notes} />
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section id="connections" class="wiki-section">
            <h2>Connections</h2>
            {area.connections.length > 0 && (
              <div class="table-wrap" style={{ marginBottom: '16px' }}>
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Destination</th>
                      <th>Type</th>
                      <th>Access Route</th>
                    </tr>
                  </thead>
                  <tbody>
                    {area.connections.map((c) => (
                      <tr key={`${c.targetSlug}-${c.via}`}>
                        <td class="cell-name">
                          <a
                            href={withBase(`/areas/${c.targetSlug}`)}
                            onClick={(e) => handleLinkClick(e, `/areas/${c.targetSlug}`)}
                          >
                            {c.targetName}
                          </a>
                        </td>
                        <td><span class="tag">{c.type}</span></td>
                        <td><AutoLinkText text={c.via} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {area.shortcuts.length > 0 && (
              <>
                <h3>Shortcuts</h3>
                <ul class="wiki-list">
                  {area.shortcuts.map((s, i) => (
                    <li key={i}><AutoLinkText text={s} /></li>
                  ))}
                </ul>
              </>
            )}
          </section>

          <section id="walkthrough" class="wiki-section">
            <h2>Walkthrough</h2>
            <div class="step-list">
              {area.walkthrough.map((step, i) => (
                <div key={i} class="step-block">
                  <div class="step-head">
                    <span class="step-title">Step {i + 1}</span>
                  </div>
                  <p style={{ marginBottom: step.warning ? '8px' : 0 }}>
                    <AutoLinkText text={step.summary} />
                  </p>
                  {step.warning && (
                    <div class="flow-deadline">
                      <WarningIcon size={13} /> <strong>Missable / Caution:</strong>{' '}
                      <AutoLinkText text={step.warning} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section id="loot" class="wiki-section">
            <h2>Loot</h2>
            <ul class="wiki-list">
              {area.notableLoot.map((item, i) => (
                <li key={i}><AutoLinkText text={item} /></li>
              ))}
            </ul>
          </section>

          <section id="inhabitants" class="wiki-section">
            <h2>Enemies &amp; NPCs</h2>
            {area.notableEnemies.length > 0 && (
              <>
                <h3>Enemies</h3>
                <ul class="wiki-list">
                  {area.notableEnemies.map((e, i) => (
                    <li key={i}><AutoLinkText text={e} /></li>
                  ))}
                </ul>
              </>
            )}
            {area.npcEncounters.length > 0 && (
              <>
                <h3>NPCs</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {area.npcEncounters.map((slug) => (
                    <a
                      key={slug}
                      href={withBase(`/npcs/${slug}`)}
                      class="btn btn-sm btn-ghost"
                      onClick={(e) => handleLinkClick(e, `/npcs/${slug}`)}
                    >
                      {slug.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase())}
                    </a>
                  ))}
                </div>
              </>
            )}
          </section>

          <PrevNextBar nav={nav} />
        </article>

        <div class="article-rail">
          <Infobox title={area.name} dlc={area.dlc} rows={infoRows} />
          <TocSidebar items={toc} />
        </div>
      </div>
    </div>
  );
}

/* ==================== BOSS DETAIL ==================== */
export function BossDetail({
  boss,
  onToc,
  nav,
}: {
  boss: BossEntry;
  onToc: (items: TocItem[]) => void;
  nav?: PrevNextNav;
}) {
  const [ngPlus, setNgPlus] = useState(false);

  const toc: TocItem[] = [
    { id: 'affinities', label: 'Weaknesses' },
    { id: 'phases', label: 'Phases' },
    { id: 'strategy', label: 'Strategy' },
    { id: 'summons', label: 'Summons' },
    { id: 'drops', label: 'Drops' },
  ];
  onToc(toc);

  const hpVal = ngPlus ? boss.hpNgPlus : boss.hpNg;
  const soulsVal = ngPlus ? boss.soulsNgPlus : boss.soulsNg;

  const infoRows: InfoboxRow[] = [
    {
      label: 'Arena',
      value: (
        <a
          href={withBase(`/areas/${boss.areaSlug}`)}
          onClick={(e) => handleLinkClick(e, `/areas/${boss.areaSlug}`)}
        >
          {boss.areaName}
        </a>
      ),
    },
    {
      label: 'Cycle',
      value: (
        <div class="seg-toggle" role="group" aria-label="New Game cycle">
          <button
            type="button"
            class={!ngPlus ? 'active' : undefined}
            onClick={() => setNgPlus(false)}
          >
            NG
          </button>
          <button
            type="button"
            class={ngPlus ? 'active' : undefined}
            onClick={() => setNgPlus(true)}
            disabled={!boss.hpNgPlus && !boss.soulsNgPlus}
          >
            NG+
          </button>
        </div>
      ),
    },
    {
      label: ngPlus ? 'HP (NG+)' : 'HP (NG)',
      value: (
        <strong class="num-pop" key={`hp-${ngPlus}`}>
          {hpVal ? hpVal.toLocaleString() : '-'}
        </strong>
      ),
    },
    {
      label: ngPlus ? 'Souls (NG+)' : 'Souls (NG)',
      value: (
        <strong class="num-pop" key={`souls-${ngPlus}`}>
          {soulsVal ? soulsVal.toLocaleString() : '-'}
        </strong>
      ),
    },
    { label: 'Optional', value: boss.optional ? 'Yes' : 'Required' },
    {
      label: 'Parryable',
      value: boss.parryable === true ? 'Yes' : boss.parryable === 'partial' ? 'Selected attacks' : 'No',
    },
    { label: 'Stagger / Riposte', value: boss.poiseBreakable ? 'Yes' : 'No' },
  ];

  return (
    <div class="reveal">
      <Breadcrumbs items={[{ label: 'Bosses & Enemies', href: '/bosses' }, { label: boss.name }]} />

      <div class="article-layout">
        <article class="article-main">
          <div class="article-header">
            <div class="article-title-row">
              <h1 class="article-title">{boss.name}</h1>
              <CopyLinkButton />
            </div>
            <div class="article-meta-row">
              <DlcBadge dlc={boss.dlc} />
              {boss.isLordOfCinder && <span class="tag tag-accent">Lord of Cinder</span>}
              <span class="tag">{boss.optional ? 'Optional' : 'Required'}</span>
            </div>
            <p class="article-lead">
              <AutoLinkText text={boss.summary} />
            </p>
          </div>

          <section id="affinities" class="wiki-section">
            <h2>Weaknesses</h2>
            <p class="dim" style={{ fontSize: 'var(--size-small)', marginBottom: '12px' }}>
              Patch 1.15.2 NG incoming damage multipliers (e.g. 120% = takes 20% extra damage; 60% = takes 40% less damage). Infobox HP and Souls are solo host values.
            </p>
            <WeaknessBadges affinities={boss.affinities} showNeutral />
            {boss.defenses && (
              <p class="dim" style={{ marginTop: '12px', fontSize: 'var(--size-small)' }}>
                Flat Defenses (NG, patch 1.15.2): Phys {boss.defenses.physical} · Magic {boss.defenses.magic} · Fire {boss.defenses.fire} · Lightning {boss.defenses.lightning} · Dark {boss.defenses.dark}
              </p>
            )}
          </section>

          <section id="phases" class="wiki-section">
            <h2>Phases</h2>
            <div class="phase-list">
              {boss.phases.map((p) => (
                <div key={p.phase} class="phase-block" data-phase={p.phase}>
                  <div class="phase-head">
                    <span class="phase-title">Phase {p.phase}</span>
                    <span class="phase-trigger">{p.trigger}</span>
                  </div>
                  <p style={{ marginBottom: '8px' }}>
                    <AutoLinkText text={p.summary} />
                  </p>
                  {p.keyMoves.length > 0 && (
                    <ul class="wiki-list" style={{ marginBottom: 0 }}>
                      {p.keyMoves.map((m, idx) => (
                        <li key={idx}><AutoLinkText text={m} /></li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section id="strategy" class="wiki-section">
            <h2>Strategy</h2>
            <ul class="wiki-list">
              {boss.strategy.map((s, i) => (
                <li key={i}><AutoLinkText text={s} /></li>
              ))}
            </ul>
          </section>

          <section id="summons" class="wiki-section">
            <h2>Summons</h2>
            {boss.summons.length === 0 ? (
              <p class="dim">No NPC phantom summons are available for this encounter.</p>
            ) : (
              <div class="table-wrap">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Phantom</th>
                      <th>Sign Location</th>
                      <th>Condition</th>
                    </tr>
                  </thead>
                  <tbody>
                    {boss.summons.map((s) => (
                      <tr key={s.name}>
                        <td class="cell-name">
                          {s.npcSlug ? (
                            <a
                              href={withBase(`/npcs/${s.npcSlug}`)}
                              onClick={(e) => handleLinkClick(e, `/npcs/${s.npcSlug}`)}
                            >
                              {s.name}
                            </a>
                          ) : (
                            s.name
                          )}
                        </td>
                        <td><AutoLinkText text={s.location} /></td>
                        <td class="dim">{s.condition ? <AutoLinkText text={s.condition} /> : 'Embered'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section id="drops" class="wiki-section">
            <h2>Drops</h2>
            <p>
              <strong>Prerequisites:</strong> <AutoLinkText text={boss.prerequisites} />
            </p>
            <ul class="wiki-list">
              {boss.drops.map((d, i) => (
                <li key={i}><AutoLinkText text={d} /></li>
              ))}
            </ul>
          </section>

          <PrevNextBar nav={nav} />
        </article>

        <div class="article-rail">
          <Infobox title={boss.name} dlc={boss.dlc} rows={infoRows} />
          <TocSidebar items={toc} />
        </div>
      </div>
    </div>
  );
}

/* ==================== NPC DETAIL ==================== */
export function NpcDetail({
  npc,
  onToc,
  nav,
}: {
  npc: NpcEntry;
  onToc: (items: TocItem[]) => void;
  nav?: PrevNextNav;
}) {
  const toc: TocItem[] = [
    { id: 'questline', label: 'Quest Steps' },
    { id: 'rewards', label: 'Rewards' },
    ...(npc.shopInventory && npc.shopInventory.length > 0
      ? [{ id: 'shop', label: 'Shop' }]
      : []),
  ];
  onToc(toc);

  const infoRows: InfoboxRow[] = [
    { label: 'Role', value: npc.role },
    {
      label: 'First Found',
      value: npc.startingAreaSlug ? (
        <a
          href={withBase(`/areas/${npc.startingAreaSlug}`)}
          onClick={(e) => handleLinkClick(e, `/areas/${npc.startingAreaSlug}`)}
        >
          {npc.startingLocation}
        </a>
      ) : (
        npc.startingLocation
      ),
    },
    { label: 'Quest Steps', value: npc.questSteps.length ? String(npc.questSteps.length) : 'None' },
    {
      label: 'Cutoff Risks',
      value:
        npc.warnings.length > 0 ? (
          <span style={{ color: 'var(--unmet)', fontWeight: 600 }}>
            {npc.warnings.length} warning{npc.warnings.length > 1 ? 's' : ''}
          </span>
        ) : (
          'None'
        ),
    },
    ...(npc.affiliations?.length
      ? [{ label: 'Affiliations', value: npc.affiliations.join(', ') }]
      : []),
  ];

  return (
    <div class="reveal">
      <Breadcrumbs items={[{ label: 'NPCs & Questlines', href: '/npcs' }, { label: npc.name }]} />

      <div class="article-layout">
        <article class="article-main">
          <div class="article-header">
            <div class="article-title-row">
              <h1 class="article-title">{npc.name}</h1>
              <CopyLinkButton />
            </div>
            <div class="article-meta-row">
              <DlcBadge dlc={npc.dlc} />
              <span class="tag">{npc.role}</span>
            </div>
            <p class="article-lead">
              <AutoLinkText text={npc.summary} />
            </p>
          </div>

          <section id="questline" class="wiki-section">
            <h2>Quest Steps</h2>
            <QuestFlowchart npc={npc} />
          </section>

          <section id="rewards" class="wiki-section">
            <h2>Rewards</h2>
            {npc.rewards.length > 0 && (
              <>
                <h3>Quest Rewards</h3>
                <ul class="wiki-list">
                  {npc.rewards.map((r, i) => (
                    <li key={i}><AutoLinkText text={r} /></li>
                  ))}
                </ul>
              </>
            )}
            {npc.dropsOnKill.length > 0 && (
              <>
                <h3>Drops if Killed</h3>
                <ul class="wiki-list">
                  {npc.dropsOnKill.map((d, i) => (
                    <li key={i}><AutoLinkText text={d} /></li>
                  ))}
                </ul>
              </>
            )}
          </section>

          {npc.shopInventory && npc.shopInventory.length > 0 && (
            <section id="shop" class="wiki-section">
              <h2>Shop</h2>
              <div class="table-wrap">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th class="num">Cost (Souls)</th>
                      <th>Unlock Condition</th>
                    </tr>
                  </thead>
                  <tbody>
                    {npc.shopInventory.map((s) => (
                      <tr key={s.name}>
                        <td><AutoLinkText text={s.name} /></td>
                        <td class="num">{typeof s.cost === 'number' ? s.cost.toLocaleString() : s.cost}</td>
                        <td class="dim">{s.condition ? <AutoLinkText text={s.condition} /> : 'Default stock'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          <PrevNextBar nav={nav} />
        </article>

        <div class="article-rail">
          <Infobox title={npc.name} dlc={npc.dlc} rows={infoRows} />
          <TocSidebar items={toc} />
        </div>
      </div>
    </div>
  );
}

/* ==================== LORE & MECHANICS DETAIL ==================== */
export function LoreDetail({
  entry,
  onToc,
  nav,
}: {
  entry: LoreMechanicsEntry;
  onToc: (items: TocItem[]) => void;
  nav?: PrevNextNav;
}) {
  const toc: TocItem[] = entry.sections.map((s) => ({ id: s.id, label: s.heading }));
  onToc(toc);

  return (
    <div class="reveal">
      <Breadcrumbs items={[{ label: 'Lore, Mechanics & Formulas', href: '/lore' }, { label: entry.name }]} />

      <div class="article-layout toc-only">
        <article class="article-main">
          <div class="article-header">
            <div class="article-title-row">
              <h1 class="article-title">{entry.name}</h1>
              <CopyLinkButton />
            </div>
            <div class="article-meta-row">
              <DlcBadge dlc={entry.dlc} />
              <span class="tag tag-accent">{entry.kind[0].toUpperCase() + entry.kind.slice(1)}</span>
            </div>
            <p class="article-lead">
              <AutoLinkText text={entry.summary} />
            </p>
          </div>

          {entry.sections.map((sec) => (
            <section key={sec.id} id={sec.id} class="wiki-section">
              <h2>{sec.heading}</h2>
              {sec.paragraphs.map((p, i) => (
                <p key={i}><AutoLinkText text={p} /></p>
              ))}
              {sec.formula && <pre class="formula-block">{sec.formula}</pre>}
              {sec.bullets && sec.bullets.length > 0 && (
                <ul class="wiki-list">
                  {sec.bullets.map((b, i) => (
                    <li key={i}><AutoLinkText text={b} /></li>
                  ))}
                </ul>
              )}
              {sec.table && (
                <div style={{ marginTop: '12px' }}>
                  <div class="table-meta">
                    <span>{sec.table.caption}</span>
                  </div>
                  <div class="table-wrap">
                    <table class="data-table">
                      <thead>
                        <tr>
                          {sec.table.headers.map((h) => (
                            <th key={h}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {sec.table.rows.map((r, ri) => (
                          <tr key={ri}>
                            {r.map((cell, ci) => (
                              <td key={ci}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </section>
          ))}

          <PrevNextBar nav={nav} />
        </article>

        <div class="article-rail">
          <TocSidebar items={toc} />
        </div>
      </div>
    </div>
  );
}
