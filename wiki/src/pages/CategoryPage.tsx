import { useMemo, useState } from 'preact/hooks';
import type {
  AreaEntry,
  ArmorEntry,
  BossEntry,
  CategoryDataMap,
  CovenantEntry,
  DlcTag,
  ItemEntry,
  LoreMechanicsEntry,
  NpcEntry,
  RingEntry,
  RouteCategory,
  ScalingGrade,
  ShieldEntry,
  SpellEntry,
  WeaponEntry,
} from '../types/wiki';
import { CATEGORY_BY_ROUTE, DLC_LABELS, DLC_SHORT } from '../lib/meta';
import { handleLinkClick, withBase } from '../lib/router';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { DataTable, type ColumnDef, type FacetDef } from '../components/DataTable';

const DLC_OPTIONS: { value: DlcTag; label: string }[] = [
  { value: 'base', label: DLC_LABELS.base },
  { value: 'aoa', label: DLC_LABELS.aoa },
  { value: 'trc', label: DLC_LABELS.trc },
];

const GRADE_RANK: Record<ScalingGrade, number> = {
  S: 6,
  A: 5,
  B: 4,
  C: 3,
  D: 2,
  E: 1,
  '-': 0,
};

function DlcCell({ dlc }: { dlc: DlcTag }) {
  const cls = dlc === 'aoa' ? 'tag tag-dlc-aoa' : dlc === 'trc' ? 'tag tag-dlc-trc' : 'tag';
  return <span class={cls}>{DLC_SHORT[dlc]}</span>;
}

function NameLink({ href, name, sub }: { href: string; name: string; sub?: string }) {
  return (
    <div class="cell-name">
      <a href={withBase(href)} onClick={(e) => handleLinkClick(e, href)}>
        {name}
      </a>
      {sub && <span class="cell-sub">{sub}</span>}
    </div>
  );
}

function GradeSpan({ grade }: { grade: ScalingGrade }) {
  if (grade === '-') return <span class="faint">-</span>;
  return <span class={`grade-${grade}`}>{grade}</span>;
}

function uniqueOptions(values: string[]) {
  return [...new Set(values)]
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b))
    .map((v) => ({ value: v, label: v }));
}

export function CategoryPage({
  category,
  data,
}: {
  category: RouteCategory;
  data: CategoryDataMap[keyof CategoryDataMap];
}) {
  const meta = CATEGORY_BY_ROUTE[category];

  return (
    <div class="reveal">
      <Breadcrumbs items={[{ label: meta.label }]} />
      <div class="article-header article-header-compact">
        <h1 class="article-title">{meta.label}</h1>
      </div>

      {category === 'areas' && <AreasTable rows={data as AreaEntry[]} />}
      {category === 'bosses' && <BossesTable rows={data as BossEntry[]} />}
      {category === 'weapons' && <WeaponsTable rows={data as WeaponEntry[]} />}
      {category === 'shields' && <ShieldsTable rows={data as ShieldEntry[]} />}
      {category === 'armor' && <ArmorTable rows={data as ArmorEntry[]} />}
      {category === 'items' && <ItemsTable rows={data as ItemEntry[]} />}
      {category === 'rings' && <RingsTable rows={data as RingEntry[]} />}
      {category === 'spells' && <SpellsTable rows={data as SpellEntry[]} />}
      {category === 'covenants' && <CovenantsTable rows={data as CovenantEntry[]} />}
      {category === 'npcs' && <NpcsTable rows={data as NpcEntry[]} />}
      {category === 'lore' && <LoreTable rows={data as LoreMechanicsEntry[]} />}
    </div>
  );
}

function AreasTable({ rows }: { rows: AreaEntry[] }) {
  const columns: ColumnDef<AreaEntry>[] = [
    { key: 'order', label: '#', align: 'center', sortValue: (r) => r.order, render: (r) => r.order },
    {
      key: 'name',
      label: 'Area',
      sortValue: (r) => r.name,
      render: (r) => <NameLink href={`/areas/${r.slug}`} name={r.name} sub={r.region} />,
    },
    { key: 'bonfires', label: 'Bonfires', align: 'right', sortValue: (r) => r.bonfires.length, render: (r) => r.bonfires.length },
    { key: 'lvl', label: 'Rec. SL', sortValue: (r) => r.recommendedLevel, render: (r) => r.recommendedLevel },
    { key: 'upg', label: 'Weapon', render: (r) => r.recommendedUpgrade },
    { key: 'opt', label: 'Route', sortValue: (r) => (r.optional ? 'Optional' : 'Required'), render: (r) => (r.optional ? <span class="dim">Optional</span> : <span style={{ color: 'var(--accent)' }}>Main Path</span>) },
    { key: 'dlc', label: 'Release', sortValue: (r) => r.dlc, render: (r) => <DlcCell dlc={r.dlc} /> },
  ];

  const facets: FacetDef<AreaEntry>[] = [
    { key: 'dlc', label: 'Release', options: DLC_OPTIONS, predicate: (r, v) => r.dlc === v },
    { key: 'region', label: 'Region', options: uniqueOptions(rows.map((r) => r.region)), predicate: (r, v) => r.region === v },
    {
      key: 'optional',
      label: 'Progression',
      options: [
        { value: 'main', label: 'Main Path' },
        { value: 'optional', label: 'Optional' },
      ],
      predicate: (r, v) => (v === 'optional' ? r.optional : !r.optional),
    },
  ];

  return (
    <DataTable
      rows={rows}
      columns={columns}
      facets={facets}
      defaultSortKey="order"
      rowKey={(r) => r.id}
      contextNote="NG recommended SL and standard upgrade."
      searchText={(r) => `${r.name} ${r.region} ${r.summary} ${r.bonfires.map((b) => b.name).join(' ')}`}
    />
  );
}

function BossesTable({ rows }: { rows: BossEntry[] }) {
  const columns: ColumnDef<BossEntry>[] = [
    {
      key: 'name',
      label: 'Name',
      sortValue: (r) => r.name,
      render: (r) => <NameLink href={`/bosses/${r.slug}`} name={r.name} sub={r.areaName} />,
    },
    {
      key: 'kind',
      label: 'Type',
      sortValue: (r) => r.kind,
      render: (r) => (
        <span class={r.isLordOfCinder ? 'tag tag-accent' : 'tag'}>
          {r.isLordOfCinder ? 'Lord of Cinder' : r.kind === 'boss' ? 'Boss' : r.kind === 'miniboss' ? 'Mini-Boss' : 'Enemy'}
        </span>
      ),
    },
    {
      key: 'hp',
      label: 'HP (NG)',
      align: 'right',
      sortValue: (r) => r.hpNg ?? 0,
      render: (r) => (r.hpNg ? r.hpNg.toLocaleString() : '-'),
    },
    {
      key: 'souls',
      label: 'Souls (NG)',
      align: 'right',
      sortValue: (r) => r.soulsNg ?? 0,
      render: (r) => (r.soulsNg ? r.soulsNg.toLocaleString() : '-'),
    },
    {
      key: 'weak',
      label: 'Key Weaknesses',
      render: (r) => {
        const w = r.affinities.filter((a) => a.rating === 'weak').slice(0, 3);
        return w.length ? (
          <span style={{ color: 'var(--gain)', fontSize: 'var(--size-small)' }}>
            {w.map((a) => a.type[0].toUpperCase() + a.type.slice(1)).join(', ')}
          </span>
        ) : (
          <span class="faint">-</span>
        );
      },
    },
    { key: 'dlc', label: 'Release', sortValue: (r) => r.dlc, render: (r) => <DlcCell dlc={r.dlc} /> },
  ];

  const facets: FacetDef<BossEntry>[] = [
    { key: 'dlc', label: 'Release', options: DLC_OPTIONS, predicate: (r, v) => r.dlc === v },
    {
      key: 'kind',
      label: 'Classification',
      options: [
        { value: 'boss', label: 'Bosses' },
        { value: 'miniboss', label: 'Mini-Bosses' },
        { value: 'enemy', label: 'Notable Enemies' },
      ],
      predicate: (r, v) => r.kind === v,
    },
    {
      key: 'optional',
      label: 'Requirement',
      options: [
        { value: 'required', label: 'Required' },
        { value: 'optional', label: 'Optional' },
      ],
      predicate: (r, v) => (v === 'optional' ? r.optional : !r.optional),
    },
  ];

  return (
    <DataTable
      rows={rows}
      columns={columns}
      facets={facets}
      defaultSortKey="hp"
      defaultSortDir="desc"
      rowKey={(r) => r.id}
      contextNote="Solo NG HP and Souls."
      searchText={(r) => `${r.name} ${r.areaName} ${r.summary} ${r.drops.join(' ')}`}
    />
  );
}

function WeaponsTable({ rows }: { rows: WeaponEntry[] }) {
  const totalBase = (w: WeaponEntry) =>
    w.maxBaseDamage.physical +
    w.maxBaseDamage.magic +
    w.maxBaseDamage.fire +
    w.maxBaseDamage.lightning +
    w.maxBaseDamage.dark;

  const columns: ColumnDef<WeaponEntry>[] = [
    {
      key: 'name',
      label: 'Weapon',
      sortValue: (r) => r.name,
      render: (r) => <NameLink href={`/weapons/${r.slug}`} name={r.name} sub={`${r.weaponType} · ${r.physType}`} />,
    },
    { key: 'maxDmg', label: 'Base AR (+10/+5)', align: 'right', sortValue: totalBase, render: (r) => totalBase(r) },
    { key: 'str', label: 'STR', align: 'center', sortValue: (r) => GRADE_RANK[r.maxScaling.str], render: (r) => <GradeSpan grade={r.maxScaling.str} /> },
    { key: 'dex', label: 'DEX', align: 'center', sortValue: (r) => GRADE_RANK[r.maxScaling.dex], render: (r) => <GradeSpan grade={r.maxScaling.dex} /> },
    { key: 'int', label: 'INT', align: 'center', sortValue: (r) => GRADE_RANK[r.maxScaling.int], render: (r) => <GradeSpan grade={r.maxScaling.int} /> },
    { key: 'fth', label: 'FTH', align: 'center', sortValue: (r) => GRADE_RANK[r.maxScaling.fth], render: (r) => <GradeSpan grade={r.maxScaling.fth} /> },
    {
      key: 'req',
      label: 'Req (S/D/I/F)',
      align: 'center',
      sortValue: (r) => r.requirements.str + r.requirements.dex + r.requirements.int + r.requirements.fth,
      render: (r) => (
        <span class="dim" style={{ fontSize: 'var(--size-small)' }}>
          {r.requirements.str}/{r.requirements.dex}/{r.requirements.int}/{r.requirements.fth}
        </span>
      ),
    },
    { key: 'weight', label: 'Wt', align: 'right', sortValue: (r) => r.weight, render: (r) => r.weight.toFixed(1) },
    { key: 'dlc', label: 'DLC', sortValue: (r) => r.dlc, render: (r) => <DlcCell dlc={r.dlc} /> },
  ];

  const facets: FacetDef<WeaponEntry>[] = [
    { key: 'class', label: 'Weapon Class', options: uniqueOptions(rows.map((r) => r.weaponType)), predicate: (r, v) => r.weaponType === v },
    { key: 'phys', label: 'Damage Type', options: uniqueOptions(rows.map((r) => r.physType)), predicate: (r, v) => r.physType === v },
    {
      key: 'infusable',
      label: 'Infusion',
      options: [
        { value: 'yes', label: 'Infusable' },
        { value: 'no', label: 'Unique / Non-infusable' },
      ],
      predicate: (r, v) => (v === 'yes' ? r.infusable : !r.infusable),
    },
    {
      key: 'scaling',
      label: 'Top Scaling (B+)',
      options: [
        { value: 'str', label: 'STR (B+)' },
        { value: 'dex', label: 'DEX (B+)' },
        { value: 'int', label: 'INT (B+)' },
        { value: 'fth', label: 'FTH (B+)' },
      ],
      predicate: (r, v) => GRADE_RANK[r.maxScaling[v as keyof WeaponEntry['maxScaling']]] >= 4,
    },
    { key: 'dlc', label: 'Release', options: DLC_OPTIONS, predicate: (r, v) => r.dlc === v },
  ];

  return (
    <DataTable
      rows={rows}
      columns={columns}
      facets={facets}
      defaultSortKey="name"
      rowKey={(r) => r.id}
      groupBy={(r) => r.weaponType}
      contextNote="Uninfused at max upgrade (+10/+5), base AR only."
      searchText={(r) => `${r.name} ${r.weaponType} ${r.weaponArt} ${r.location} ${r.summary}`}
    />
  );
}

function ShieldsTable({ rows }: { rows: ShieldEntry[] }) {
  const columns: ColumnDef<ShieldEntry>[] = [
    {
      key: 'name',
      label: 'Shield',
      sortValue: (r) => r.name,
      render: (r) => <NameLink href={`/shields/${r.slug}`} name={r.name} sub={r.shieldClass} />,
    },
    { key: 'phys', label: 'Phys %', align: 'right', sortValue: (r) => r.guardAbsorption.physical, render: (r) => r.guardAbsorption.physical.toFixed(0) },
    { key: 'mag', label: 'Mag %', align: 'right', sortValue: (r) => r.guardAbsorption.magic, render: (r) => r.guardAbsorption.magic.toFixed(0) },
    { key: 'fire', label: 'Fire %', align: 'right', sortValue: (r) => r.guardAbsorption.fire, render: (r) => r.guardAbsorption.fire.toFixed(0) },
    { key: 'ltn', label: 'Ltn %', align: 'right', sortValue: (r) => r.guardAbsorption.lightning, render: (r) => r.guardAbsorption.lightning.toFixed(0) },
    { key: 'dark', label: 'Dark %', align: 'right', sortValue: (r) => r.guardAbsorption.dark, render: (r) => r.guardAbsorption.dark.toFixed(0) },
    { key: 'stab', label: 'Stab (Max)', align: 'right', sortValue: (r) => r.stabilityMax, render: (r) => `${r.stabilityBase} → ${r.stabilityMax}` },
    { key: 'wa', label: 'Skill', sortValue: (r) => r.weaponArt, render: (r) => r.weaponArt },
    { key: 'wt', label: 'Wt', align: 'right', sortValue: (r) => r.weight, render: (r) => r.weight.toFixed(1) },
    { key: 'dlc', label: 'DLC', sortValue: (r) => r.dlc, render: (r) => <DlcCell dlc={r.dlc} /> },
  ];

  const facets: FacetDef<ShieldEntry>[] = [
    { key: 'class', label: 'Class', options: uniqueOptions(rows.map((r) => r.shieldClass)), predicate: (r, v) => r.shieldClass === v },
    { key: 'skill', label: 'Weapon Art', options: uniqueOptions(rows.map((r) => r.weaponArt)), predicate: (r, v) => r.weaponArt === v },
    { key: 'dlc', label: 'Release', options: DLC_OPTIONS, predicate: (r, v) => r.dlc === v },
  ];

  return (
    <DataTable
      rows={rows}
      columns={columns}
      facets={facets}
      defaultSortKey="stab"
      defaultSortDir="desc"
      rowKey={(r) => r.id}
      contextNote="+0 Uninfused guard %; stability +0 to +10/+5."
      searchText={(r) => `${r.name} ${r.shieldClass} ${r.weaponArt} ${r.location}`}
    />
  );
}

function ArmorTable({ rows }: { rows: ArmorEntry[] }) {
  const columns: ColumnDef<ArmorEntry>[] = [
    {
      key: 'name',
      label: 'Armor Piece',
      sortValue: (r) => r.name,
      render: (r) => <NameLink href={`/armor/${r.slug}`} name={r.name} sub={r.setName} />,
    },
    { key: 'slot', label: 'Slot', sortValue: (r) => r.slot, render: (r) => r.slot[0].toUpperCase() + r.slot.slice(1) },
    { key: 'phys', label: 'Phys %', align: 'right', sortValue: (r) => r.absorption.physical, render: (r) => r.absorption.physical.toFixed(1) },
    { key: 'mag', label: 'Mag %', align: 'right', sortValue: (r) => r.absorption.magic, render: (r) => r.absorption.magic.toFixed(1) },
    { key: 'fire', label: 'Fire %', align: 'right', sortValue: (r) => r.absorption.fire, render: (r) => r.absorption.fire.toFixed(1) },
    { key: 'poise', label: 'Poise', align: 'right', sortValue: (r) => r.poise, render: (r) => r.poise.toFixed(1) },
    { key: 'wt', label: 'Wt', align: 'right', sortValue: (r) => r.weight, render: (r) => r.weight.toFixed(1) },
    { key: 'dlc', label: 'DLC', sortValue: (r) => r.dlc, render: (r) => <DlcCell dlc={r.dlc} /> },
  ];

  const facets: FacetDef<ArmorEntry>[] = [
    {
      key: 'slot',
      label: 'Slot',
      options: [
        { value: 'head', label: 'Head' },
        { value: 'chest', label: 'Chest' },
        { value: 'hands', label: 'Hands' },
        { value: 'legs', label: 'Legs' },
      ],
      predicate: (r, v) => r.slot === v,
    },
    { key: 'dlc', label: 'Release', options: DLC_OPTIONS, predicate: (r, v) => r.dlc === v },
  ];

  return (
    <DataTable
      rows={rows}
      columns={columns}
      facets={facets}
      defaultSortKey="poise"
      defaultSortDir="desc"
      rowKey={(r) => r.id}
      contextNote="Single-piece absorption (%) and poise (1.15.2)."
      searchText={(r) => `${r.name} ${r.setName} ${r.slot} ${r.location}`}
    />
  );
}

function ItemsTable({ rows }: { rows: ItemEntry[] }) {
  const columns: ColumnDef<ItemEntry>[] = [
    {
      key: 'name',
      label: 'Item',
      sortValue: (r) => r.name,
      render: (r) => <NameLink href={`/items/${r.slug}`} name={r.name} sub={r.itemCategory} />,
    },
    { key: 'summary', label: 'Summary', render: (r) => <span class="dim">{r.summary}</span> },
    { key: 'max', label: 'Carry', align: 'right', sortValue: (r) => r.maxCarry ?? 0, render: (r) => r.maxCarry ?? '-' },
    { key: 'dlc', label: 'DLC', sortValue: (r) => r.dlc, render: (r) => <DlcCell dlc={r.dlc} /> },
  ];

  const facets: FacetDef<ItemEntry>[] = [
    { key: 'cat', label: 'Category', options: uniqueOptions(rows.map((r) => r.itemCategory)), predicate: (r, v) => r.itemCategory === v },
    { key: 'dlc', label: 'Release', options: DLC_OPTIONS, predicate: (r, v) => r.dlc === v },
  ];

  return (
    <DataTable
      rows={rows}
      columns={columns}
      facets={facets}
      defaultSortKey="name"
      rowKey={(r) => r.id}
      contextNote="Max carry per inventory slot."
      searchText={(r) => `${r.name} ${r.itemCategory} ${r.summary} ${r.locations.join(' ')}`}
    />
  );
}

function RingsTable({ rows }: { rows: RingEntry[] }) {
  const columns: ColumnDef<RingEntry>[] = [
    {
      key: 'name',
      label: 'Ring',
      sortValue: (r) => r.name,
      render: (r) => <NameLink href={`/rings/${r.slug}`} name={r.name} sub={r.ringCategory} />,
    },
    {
      key: 'versions',
      label: 'Versions',
      align: 'center',
      sortValue: (r) => r.versions.length,
      render: (r) => r.versions.map((v) => v.label).join(', '),
    },
    { key: 'effect', label: 'Base Effect', render: (r) => <span class="dim">{r.versions[0]?.effect ?? r.summary}</span> },
    { key: 'wt', label: 'Wt', align: 'right', sortValue: (r) => r.versions[0]?.weight ?? 0, render: (r) => (r.versions[0]?.weight ?? 0).toFixed(1) },
    { key: 'dlc', label: 'DLC', sortValue: (r) => r.dlc, render: (r) => <DlcCell dlc={r.dlc} /> },
  ];

  const facets: FacetDef<RingEntry>[] = [
    { key: 'cat', label: 'Category', options: uniqueOptions(rows.map((r) => r.ringCategory)), predicate: (r, v) => r.ringCategory === v },
    {
      key: 'plus',
      label: 'Upgraded Versions',
      options: [
        { value: 'multi', label: 'Has +1 / +2 / +3' },
        { value: 'single', label: 'Base Only' },
      ],
      predicate: (r, v) => (v === 'multi' ? r.versions.length > 1 : r.versions.length === 1),
    },
    { key: 'dlc', label: 'Release', options: DLC_OPTIONS, predicate: (r, v) => r.dlc === v },
  ];

  return (
    <DataTable
      rows={rows}
      columns={columns}
      facets={facets}
      defaultSortKey="name"
      rowKey={(r) => r.id}
      contextNote="PvE values (1.15.2)."
      searchText={(r) => `${r.name} ${r.ringCategory} ${r.summary} ${r.versions.map((v) => `${v.effect} ${v.location}`).join(' ')}`}
    />
  );
}

function SpellsTable({ rows }: { rows: SpellEntry[] }) {
  const columns: ColumnDef<SpellEntry>[] = [
    {
      key: 'name',
      label: 'Spell',
      sortValue: (r) => r.name,
      render: (r) => <NameLink href={`/spells/${r.slug}`} name={r.name} sub={r.school[0].toUpperCase() + r.school.slice(1)} />,
    },
    { key: 'fp', label: 'FP', align: 'right', sortValue: (r) => r.fpCost, render: (r) => r.fpCost },
    { key: 'slots', label: 'Slots', align: 'center', sortValue: (r) => r.slots, render: (r) => r.slots },
    { key: 'int', label: 'INT', align: 'right', sortValue: (r) => r.requirements.int, render: (r) => r.requirements.int || '-' },
    { key: 'fth', label: 'FTH', align: 'right', sortValue: (r) => r.requirements.fth, render: (r) => r.requirements.fth || '-' },
    { key: 'summary', label: 'Effect', render: (r) => <span class="dim">{r.summary}</span> },
    { key: 'dlc', label: 'DLC', sortValue: (r) => r.dlc, render: (r) => <DlcCell dlc={r.dlc} /> },
  ];

  const facets: FacetDef<SpellEntry>[] = [
    {
      key: 'school',
      label: 'School',
      options: [
        { value: 'sorcery', label: 'Sorcery' },
        { value: 'miracle', label: 'Miracle' },
        { value: 'pyromancy', label: 'Pyromancy' },
      ],
      predicate: (r, v) => r.school === v,
    },
    {
      key: 'slots',
      label: 'Slots',
      options: [
        { value: '1', label: '1 Slot' },
        { value: '2', label: '2 Slots' },
      ],
      predicate: (r, v) => String(r.slots) === v,
    },
    { key: 'dlc', label: 'Release', options: DLC_OPTIONS, predicate: (r, v) => r.dlc === v },
  ];

  return (
    <DataTable
      rows={rows}
      columns={columns}
      facets={facets}
      defaultSortKey="name"
      rowKey={(r) => r.id}
      contextNote="Patch 1.15.2 FP, slots, and min INT/FTH."
      searchText={(r) => `${r.name} ${r.school} ${r.summary} ${r.location}`}
    />
  );
}

function CovenantsTable({ rows }: { rows: CovenantEntry[] }) {
  const columns: ColumnDef<CovenantEntry>[] = [
    {
      key: 'name',
      label: 'Covenant',
      sortValue: (r) => r.name,
      render: (r) => <NameLink href={`/covenants/${r.slug}`} name={r.name} sub={r.altarLocation} />,
    },
    { key: 'offering', label: 'Offering', sortValue: (r) => r.offeringItem, render: (r) => r.offeringItem },
    {
      key: 'r1',
      label: 'Rank 1 (10)',
      render: (r) => r.rewards[0]?.rewardName ?? '-',
    },
    {
      key: 'r2',
      label: 'Rank 2 (30)',
      render: (r) => r.rewards[1]?.rewardName ?? '-',
    },
    { key: 'dlc', label: 'DLC', sortValue: (r) => r.dlc, render: (r) => <DlcCell dlc={r.dlc} /> },
  ];

  return (
    <DataTable
      rows={rows}
      columns={columns}
      defaultSortKey="name"
      rowKey={(r) => r.id}
      contextNote="Cumulative offerings (10 / 30), carry into NG+."
      searchText={(r) => `${r.name} ${r.offeringItem} ${r.leader} ${r.rewards.map((x) => x.rewardName).join(' ')}`}
    />
  );
}

function NpcsTable({ rows }: { rows: NpcEntry[] }) {
  const columns: ColumnDef<NpcEntry>[] = [
    {
      key: 'name',
      label: 'NPC',
      sortValue: (r) => r.name,
      render: (r) => <NameLink href={`/npcs/${r.slug}`} name={r.name} sub={r.role} />,
    },
    { key: 'loc', label: 'First Encounter', sortValue: (r) => r.startingLocation, render: (r) => r.startingLocation },
    { key: 'steps', label: 'Steps', align: 'center', sortValue: (r) => r.questSteps.length, render: (r) => r.questSteps.length || '-' },
    {
      key: 'warn',
      label: 'Cutoff Warnings',
      align: 'center',
      sortValue: (r) => r.warnings.length,
      render: (r) =>
        r.warnings.length > 0 ? (
          <span class="tag tag-warn">{r.warnings.length} cutoff{r.warnings.length > 1 ? 's' : ''}</span>
        ) : (
          <span class="faint">None</span>
        ),
    },
    { key: 'dlc', label: 'DLC', sortValue: (r) => r.dlc, render: (r) => <DlcCell dlc={r.dlc} /> },
  ];

  const facets: FacetDef<NpcEntry>[] = [
    { key: 'dlc', label: 'Release', options: DLC_OPTIONS, predicate: (r, v) => r.dlc === v },
    {
      key: 'quest',
      label: 'Questline',
      options: [
        { value: 'yes', label: 'Has Questline' },
        { value: 'shop', label: 'Merchant / Shop' },
      ],
      predicate: (r, v) =>
        v === 'yes' ? r.questSteps.length > 0 : Boolean(r.shopInventory && r.shopInventory.length > 0),
    },
  ];

  return (
    <DataTable
      rows={rows}
      columns={columns}
      facets={facets}
      defaultSortKey="steps"
      defaultSortDir="desc"
      rowKey={(r) => r.id}
      contextNote="Cutoffs mark steps that permanently lock rewards."
      searchText={(r) => `${r.name} ${r.role} ${r.startingLocation} ${r.summary} ${r.rewards.join(' ')}`}
    />
  );
}

function LoreTable({ rows }: { rows: LoreMechanicsEntry[] }) {
  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | 'formula' | 'mechanics' | 'lore'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (kindFilter !== 'all' && r.kind !== kindFilter) return false;
      if (!q) return true;
      return `${r.name} ${r.kind} ${r.summary}`.toLowerCase().includes(q);
    });
  }, [rows, query, kindFilter]);

  const groups: { key: LoreMechanicsEntry['kind']; title: string }[] = [
    { key: 'formula', title: 'Formulas' },
    { key: 'mechanics', title: 'Mechanics' },
    { key: 'lore', title: 'Lore' },
  ];

  return (
    <div>
      <div class="filter-bar">
        <fieldset class="field field-search">
          <legend>Filter ( / )</legend>
          <input
            type="text"
            placeholder="Search formulas, poise, soft caps, lore…"
            value={query}
            onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
            aria-label="Filter lore and mechanics"
          />
        </fieldset>

        <fieldset class="field">
          <legend>Topic Kind</legend>
          <select
            aria-label="Topic Kind"
            value={kindFilter}
            onChange={(e) => setKindFilter((e.target as HTMLSelectElement).value as typeof kindFilter)}
          >
            <option value="all">All Topics</option>
            <option value="formula">Formulas &amp; Math</option>
            <option value="mechanics">Mechanics</option>
            <option value="lore">Lore</option>
          </select>
        </fieldset>

        {(query || kindFilter !== 'all') && (
          <button
            type="button"
            class="field-action-btn"
            onClick={() => {
              setQuery('');
              setKindFilter('all');
            }}
          >
            Reset
          </button>
        )}
      </div>

      <div class="table-meta">
        <span>
          Showing{' '}
          <strong class="num-pop" key={filtered.length} style={{ color: 'var(--accent)' }}>
            {filtered.length}
          </strong>{' '}
          of {rows.length} entries
        </span>
      </div>

      <div class="editorial-groups">
        {groups.map((g) => {
          const items = filtered.filter((r) => r.kind === g.key);
          if (items.length === 0) return null;
          return (
            <section key={g.key}>
              <div class="editorial-group-head">
                <h2>{g.title}</h2>
                <span class="count">{items.length}</span>
              </div>
              <div>
                {items.map((item) => (
                  <a
                    key={item.id}
                    href={withBase(`/lore/${item.slug}`)}
                    class="editorial-row"
                    onClick={(e) => handleLinkClick(e, `/lore/${item.slug}`)}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', flexWrap: 'wrap' }}>
                        <span class="editorial-row-title">{item.name}</span>
                        <span class="count" style={{ textTransform: 'capitalize' }}>
                          {item.kind}
                        </span>
                      </div>
                      <p class="editorial-row-desc">{item.summary}</p>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                      <DlcCell dlc={item.dlc} />
                      <span class="count">{item.sections.length} section{item.sections.length > 1 ? 's' : ''}</span>
                    </div>
                  </a>
                ))}
              </div>
            </section>
          );
        })}
        {filtered.length === 0 && (
          <p class="dim" style={{ padding: '24px 0', textAlign: 'center' }}>
            No entries match the current filters.
          </p>
        )}
      </div>
    </div>
  );
}
