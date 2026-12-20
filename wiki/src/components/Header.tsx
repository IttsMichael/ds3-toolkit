import type { Route } from '../lib/router';
import { handleLinkClick, LANDING_URL, withBase } from '../lib/router';
import type { RouteCategory } from '../types/wiki';
import { ArrowLeftIcon, BonfireIcon, CloseIcon, ListIcon, MenuIcon, SearchIcon } from './Icons';

const TOP_NAV: { label: string; route: RouteCategory; matches: RouteCategory[] }[] = [
  { label: 'Areas', route: 'areas', matches: ['areas'] },
  { label: 'Bosses', route: 'bosses', matches: ['bosses'] },
  { label: 'Equipment', route: 'weapons', matches: ['weapons', 'shields', 'armor'] },
  { label: 'Items & Magic', route: 'rings', matches: ['items', 'rings', 'spells', 'covenants'] },
  { label: 'NPCs', route: 'npcs', matches: ['npcs'] },
  { label: 'Lore', route: 'lore', matches: ['lore'] },
];

export function Header({
  route,
  sidebarOpen,
  onToggleSidebar,
  onOpenSearch,
  hasToc,
  onOpenToc,
}: {
  route: Route;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onOpenSearch: () => void;
  hasToc: boolean;
  onOpenToc: () => void;
}) {
  const activeCat = route.page === 'category' || route.page === 'detail' ? route.category : null;

  return (
    <header class="site-header">
      <div class="site-header-inner">
        <div class="header-left">
          <button
            type="button"
            class="icon-btn mobile-only"
            onClick={onToggleSidebar}
            aria-label={sidebarOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={sidebarOpen}
          >
            <span key={sidebarOpen ? 'x' : 'm'} class="icon-swap-enter">
              {sidebarOpen ? <CloseIcon size={17} /> : <MenuIcon size={17} />}
            </span>
          </button>

          <a
            class="hub-link"
            href={LANDING_URL}
            aria-label="Back to landing page (Calculator and Wiki)"
            title="Back to landing page (Calculator & Wiki)"
          >
            <ArrowLeftIcon size={13} />
            <span class="hub-link-label">Hub</span>
          </a>

          <span class="header-sep" aria-hidden="true" />

          <a class="site-brand" href={withBase('/')} onClick={(e) => handleLinkClick(e, '/')}>
            <BonfireIcon size={19} />
            <span>DS3 WIKI</span>
          </a>
        </div>

        <div class="header-right">
          <button
            type="button"
            class="header-search"
            onClick={onOpenSearch}
            aria-label="Open global search (Ctrl+K)"
          >
            <span class="header-search-left">
              <SearchIcon size={14} />
              <span class="search-label">Search weapons, bosses, lore…</span>
            </span>
            <kbd class="kbd">Ctrl K</kbd>
          </button>

          <nav class="site-nav" aria-label="Primary navigation">
            {TOP_NAV.map((item) => {
              const isCurrent = activeCat !== null && item.matches.includes(activeCat);
              return (
                <a
                  key={item.route}
                  href={withBase(`/${item.route}`)}
                  class={isCurrent ? 'current' : undefined}
                  onClick={(e) => handleLinkClick(e, `/${item.route}`)}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {hasToc && (
            <button
              type="button"
              class="icon-btn toc-drawer-trigger"
              onClick={onOpenToc}
              aria-label="Open table of contents"
              title="On this page"
            >
              <ListIcon size={16} />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
