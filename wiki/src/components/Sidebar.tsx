import { CATEGORIES } from '../lib/meta';
import { prefetchCategory } from '../lib/data-loader';
import { handleLinkClick, LANDING_URL, withBase, type Route } from '../lib/router';
import type { CategoryKey } from '../types/wiki';
import { ArrowLeftIcon, CategoryIcon, CloseIcon } from './Icons';

const PILLARS = ['World', 'Equipment', 'Items & Magic', 'Characters', 'Knowledge'];

function SidebarContent({
  route,
  counts,
  onNavigate,
}: {
  route: Route;
  counts?: Partial<Record<CategoryKey, number>>;
  onNavigate?: () => void;
}) {
  const activeCat = route.page === 'category' || route.page === 'detail' ? route.category : null;

  return (
    <nav aria-label="Wiki categories">
      {PILLARS.map((pillar) => {
        const items = CATEGORIES.filter((c) => c.pillar === pillar);
        return (
          <div key={pillar} class="sidebar-group">
            <div class="sidebar-group-title">{pillar}</div>
            {items.map((cat) => {
              const isCurrent = activeCat === cat.route;
              const cnt = counts?.[cat.key];
              return (
                <a
                  key={cat.key}
                  href={withBase(`/${cat.route}`)}
                  class={`sidebar-link ${isCurrent ? 'current' : ''}`}
                  onMouseEnter={() => prefetchCategory(cat.key)}
                  onClick={(e) => {
                    handleLinkClick(e, `/${cat.route}`);
                    onNavigate?.();
                  }}
                >
                  <span class="sidebar-link-left">
                    <CategoryIcon category={cat.key} size={15} />
                    <span>{cat.shortLabel}</span>
                  </span>
                  {typeof cnt === 'number' && <span class="count">{cnt}</span>}
                </a>
              );
            })}
          </div>
        );
      })}
    </nav>
  );
}

export function Sidebar({
  route,
  counts,
}: {
  route: Route;
  counts?: Partial<Record<CategoryKey, number>>;
}) {
  return (
    <aside class="wiki-sidebar">
      <SidebarContent route={route} counts={counts} />
    </aside>
  );
}

export function MobileSidebarDrawer({
  open,
  route,
  counts,
  onClose,
}: {
  open: boolean;
  route: Route;
  counts?: Partial<Record<CategoryKey, number>>;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <>
      <div class="drawer-backdrop" onClick={onClose} />
      <aside class="drawer-panel left" aria-label="Mobile navigation">
        <div class="drawer-head">
          <strong style={{ fontFamily: 'var(--font-logo)', color: 'var(--accent)' }}>DS3 Wiki</strong>
          <button type="button" class="icon-btn" onClick={onClose} aria-label="Close navigation">
            <CloseIcon size={16} />
          </button>
        </div>
        <a href={LANDING_URL} class="drawer-hub-link">
          <ArrowLeftIcon size={14} />
          <span>Back to Hub (Calculator &amp; Wiki)</span>
        </a>
        <SidebarContent route={route} counts={counts} onNavigate={onClose} />
      </aside>
    </>
  );
}
