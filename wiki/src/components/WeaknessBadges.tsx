import type { DamageAffinity } from '../types/wiki';
import { DamageTypeIcon } from './Icons';

const LABELS: Record<DamageAffinity['type'], string> = {
  standard: 'Standard',
  slash: 'Slash',
  strike: 'Strike',
  thrust: 'Thrust',
  magic: 'Magic',
  fire: 'Fire',
  lightning: 'Lightning',
  dark: 'Dark',
  bleed: 'Bleed',
  poison: 'Poison',
  frost: 'Frost',
};

const RATING_TEXT: Record<DamageAffinity['rating'], string> = {
  weak: 'Weak',
  neutral: 'Neutral',
  resistant: 'Resist',
  immune: 'Immune',
};

export function WeaknessBadges({
  affinities,
  showNeutral = false,
}: {
  affinities: DamageAffinity[];
  showNeutral?: boolean;
}) {
  const shown = showNeutral ? affinities : affinities.filter((a) => a.rating !== 'neutral');
  if (shown.length === 0) {
    return <p class="dim">No notable elemental or status affinities recorded.</p>;
  }

  return (
    <div class="affinity-grid" role="list" aria-label="Elemental and status affinities">
      {shown.map((a) => {
        const multText =
          typeof a.multiplier === 'number' ? ` (${Math.round(a.multiplier * 100)}%)` : '';
        return (
          <span
            key={a.type}
            role="listitem"
            class={`affinity-badge rating-${a.rating}`}
            title={a.note ?? `${LABELS[a.type]}: ${RATING_TEXT[a.rating]}${multText}`}
          >
            <DamageTypeIcon type={a.type} size={13} />
            <span>{LABELS[a.type]}</span>
            <span class="affinity-rating-label">
              {RATING_TEXT[a.rating]}
              {multText}
            </span>
          </span>
        );
      })}
    </div>
  );
}
