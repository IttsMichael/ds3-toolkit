import { useState } from 'preact/hooks';
import type { ScalingGrade, WeaponEntry } from '../types/wiki';
import { useToast } from './Toast';

function GradeCell({ grade }: { grade: ScalingGrade }) {
  if (grade === '-') return <span class="faint">-</span>;
  return <span class={`grade-${grade}`}>{grade}</span>;
}

export function UpgradeTable({ weapon }: { weapon: WeaponEntry }) {
  const [selectedInfusion, setSelectedInfusion] = useState(
    weapon.infusions[0]?.infusion ?? 'Normal',
  );
  const [copiedLevel, setCopiedLevel] = useState<number | null>(null);
  const toast = useToast();

  const activeTable =
    weapon.infusions.find((t) => t.infusion === selectedInfusion) ?? weapon.infusions[0];

  if (!activeTable || activeTable.rows.length === 0) {
    return <p class="dim">This weapon cannot be upgraded.</p>;
  }

  const hasStatus = activeTable.rows.some(
    (r) => r.status && (r.status.bleed || r.status.poison || r.status.frost),
  );

  const copyRow = async (lvl: number, row: typeof activeTable.rows[number]) => {
    const parts = [
      `${weapon.name} (${activeTable.infusion}) +${lvl}`,
      `Phys:${row.damage.physical}`,
      row.damage.magic ? `Mag:${row.damage.magic}` : null,
      row.damage.fire ? `Fire:${row.damage.fire}` : null,
      row.damage.lightning ? `Ltn:${row.damage.lightning}` : null,
      row.damage.dark ? `Dark:${row.damage.dark}` : null,
      `Scaling ${row.scaling.str}/${row.scaling.dex}/${row.scaling.int}/${row.scaling.fth}`,
    ].filter(Boolean);
    try {
      await navigator.clipboard.writeText(parts.join(' · '));
      setCopiedLevel(lvl);
      window.setTimeout(() => setCopiedLevel((cur) => (cur === lvl ? null : cur)), 480);
      toast.push(`Copied +${lvl} ${activeTable.infusion} stat row`);
    } catch {
      toast.push('Clipboard unavailable', 'error');
    }
  };

  return (
    <div>
      {weapon.infusions.length > 1 && (
        <div class="infusion-tabs" role="tablist" aria-label="Weapon infusion">
          {weapon.infusions.map((inf) => (
            <button
              key={inf.infusion}
              type="button"
              role="tab"
              aria-selected={inf.infusion === activeTable.infusion}
              class={`infusion-tab ${inf.infusion === activeTable.infusion ? 'active' : ''}`}
              onClick={() => setSelectedInfusion(inf.infusion)}
            >
              {inf.infusion === 'Normal' ? 'Standard' : inf.infusion}
            </button>
          ))}
        </div>
      )}

      <div class="table-meta">
        <span>
          <strong class="text-swap" key={activeTable.infusion} style={{ color: 'var(--accent)' }}>
            {activeTable.infusion === 'Normal' ? 'Standard' : activeTable.infusion}
          </strong>{' '}
          · Base damage (0 scaling) &amp; grades (+0 to +{weapon.maxUpgrade}, {weapon.upgradeMaterial}) · {activeTable.buffable ? 'Buffable' : 'Not buffable'}
        </span>
        <span class="faint table-meta-right">Click row to copy</span>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Level</th>
              <th class="num">Phys</th>
              <th class="num">Magic</th>
              <th class="num">Fire</th>
              <th class="num">Ltn</th>
              <th class="num">Dark</th>
              <th class="center">STR</th>
              <th class="center">DEX</th>
              <th class="center">INT</th>
              <th class="center">FTH</th>
              {hasStatus && <th class="num">Aux</th>}
            </tr>
          </thead>
          <tbody key={activeTable.infusion}>
            {activeTable.rows.map((row) => {
              const auxParts: string[] = [];
              if (row.status?.bleed) auxParts.push(`Bld ${row.status.bleed}`);
              if (row.status?.poison) auxParts.push(`Psn ${row.status.poison}`);
              if (row.status?.frost) auxParts.push(`Frst ${row.status.frost}`);
              return (
                <tr
                  key={row.level}
                  class={copiedLevel === row.level ? 'row-copied' : undefined}
                  onClick={() => void copyRow(row.level, row)}
                  style={{ cursor: 'pointer' }}
                  title="Click to copy stat row"
                >
                  <td style={{ fontWeight: 600, color: 'var(--accent)' }}>+{row.level}</td>
                  <td class="num"><span class="num-pop">{row.damage.physical || '-'}</span></td>
                  <td class="num"><span class="num-pop">{row.damage.magic || '-'}</span></td>
                  <td class="num"><span class="num-pop">{row.damage.fire || '-'}</span></td>
                  <td class="num"><span class="num-pop">{row.damage.lightning || '-'}</span></td>
                  <td class="num"><span class="num-pop">{row.damage.dark || '-'}</span></td>
                  <td class="center"><GradeCell grade={row.scaling.str} /></td>
                  <td class="center"><GradeCell grade={row.scaling.dex} /></td>
                  <td class="center"><GradeCell grade={row.scaling.int} /></td>
                  <td class="center"><GradeCell grade={row.scaling.fth} /></td>
                  {hasStatus && <td class="num">{auxParts.length ? auxParts.join(', ') : '-'}</td>}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
