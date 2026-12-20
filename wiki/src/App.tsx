import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type {
  AreaEntry,
  ArmorEntry,
  BossEntry,
  CategoryDataMap,
  CategoryKey,
  CovenantEntry,
  ItemEntry,
  LoreMechanicsEntry,
  NpcEntry,
  RingEntry,
  SearchIndexPayload,
  ShieldEntry,
  SpellEntry,
  WeaponEntry,
} from './types/wiki';
import {
  getCachedCategory,
  loadCategory,
  loadSearchIndex,
} from './lib/data-loader';
import { buildLinkMatcher } from './lib/crosslink';
import { CATEGORY_BY_ROUTE } from './lib/meta';
import {
  CALC_URL,
  handleLinkClick,
  LANDING_URL,
  navigate,
  ROUTE_TO_CHUNK,
  useRoute,
  withBase,
} from './lib/router';
import { CrossLinkProvider } from './components/AutoLinkText';
import { Header } from './components/Header';
import { MobileSidebarDrawer, Sidebar } from './components/Sidebar';
import { SearchModal } from './components/SearchModal';
import { ArticleSkeleton, TableSkeleton } from './components/Skeleton';
import { ToastProvider, useToast } from './components/Toast';
import { TocDrawer, type TocItem } from './components/TocSidebar';
import { HomePage } from './pages/HomePage';
import { CategoryPage } from './pages/CategoryPage';
import {
  AreaDetail,
  BossDetail,
  LoreDetail,
  NpcDetail,
  type PrevNextNav,
} from './pages/WorldDetailPages';
import {
  ArmorDetail,
  CovenantDetail,
  ItemDetail,
  RingDetail,
  ShieldDetail,
  SpellDetail,
  WeaponDetail,
} from './pages/GearMagicDetailPages';

function WikiShell() {
  const route = useRoute();
  const toast = useToast();

  const [index, setIndex] = useState<SearchIndexPayload | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);
  const [tocItems, setTocItems] = useState<TocItem[]>([]);

  const chunkKey: CategoryKey | null =
    route.page === 'category' || route.page === 'detail'
      ? ROUTE_TO_CHUNK[route.category]
      : null;

  const [loadedChunk, setLoadedChunk] = useState<{
    key: CategoryKey;
    data: CategoryDataMap[CategoryKey];
  } | null>(() => {
    if (!chunkKey) return null;
    const cached = getCachedCategory(chunkKey);
    return cached ? { key: chunkKey, data: cached } : null;
  });
  const [error, setError] = useState<{ key: CategoryKey; message: string } | null>(null);

  const categoryData: CategoryDataMap[CategoryKey] | null = chunkKey
    ? getCachedCategory(chunkKey) ?? (loadedChunk?.key === chunkKey ? loadedChunk.data : null)
    : null;
  const activeError = chunkKey && error?.key === chunkKey ? error.message : null;
  const loading = Boolean(chunkKey && !categoryData && !activeError);

  const tocRef = useRef<TocItem[]>([]);
  const setTocStable = (items: TocItem[]) => {
    const prevKey = tocRef.current.map((i) => i.id).join('|');
    const nextKey = items.map((i) => i.id).join('|');
    if (prevKey !== nextKey) {
      tocRef.current = items;
      setTocItems(items);
    }
  };

  // Load search index once on startup
  useEffect(() => {
    loadSearchIndex()
      .then(setIndex)
      .catch(() => {
        toast.push('Could not load search index', 'error');
      });
  }, []);

  // Lazy-load category JSON chunk when route changes
  useEffect(() => {
    if (!chunkKey) {
      setLoadedChunk(null);
      setError(null);
      setTocStable([]);
      return;
    }

    const cached = getCachedCategory(chunkKey);
    if (cached) {
      setLoadedChunk({ key: chunkKey, data: cached });
      setError(null);
      return;
    }

    let cancelled = false;
    setError(null);

    loadCategory(chunkKey)
      .then((data) => {
        if (!cancelled) {
          setLoadedChunk({ key: chunkKey, data });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError({
            key: chunkKey,
            message: err instanceof Error ? err.message : 'Failed to load data',
          });
          toast.push('Failed to load category data', 'error');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [chunkKey]);

  // Clear TOC on non-detail pages
  useEffect(() => {
    if (route.page !== 'detail') {
      setTocStable([]);
      setTocOpen(false);
    }
  }, [route.page]);

  // Global keyboard shortcuts: Cmd/Ctrl+K search, [ / ] prev/next
  const prevNextRef = useRef<PrevNextNav | undefined>(undefined);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
        return;
      }
      const tag = (document.activeElement?.tagName ?? '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || searchOpen) return;

      if (e.key === '[' && prevNextRef.current?.prev) {
        e.preventDefault();
        navigate(prevNextRef.current.prev.href);
      } else if (e.key === ']' && prevNextRef.current?.next) {
        e.preventDefault();
        navigate(prevNextRef.current.next.href);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen]);

  // Document title update
  useEffect(() => {
    if (route.page === 'home') {
      document.title = 'DS3 Wiki';
    } else if (route.page === 'category') {
      document.title = `${CATEGORY_BY_ROUTE[route.category].label} | DS3 Wiki`;
    } else if (route.page === 'detail' && categoryData) {
      const found = (categoryData as { slug: string; name: string }[]).find(
        (x) => x.slug === route.slug,
      );
      document.title = found ? `${found.name} | DS3 Wiki` : 'Not Found | DS3 Wiki';
    }
  }, [route, categoryData]);

  const linkMatcher = useMemo(
    () => buildLinkMatcher(index?.entries ?? []),
    [index],
  );

  const currentRouteStr =
    route.page === 'detail'
      ? `/${route.category}/${route.slug}`
      : route.page === 'category'
        ? `/${route.category}`
        : '/';

  // Compute prev/next on detail pages
  let prevNext: PrevNextNav | undefined;
  if (route.page === 'detail' && categoryData) {
    const list = categoryData as { slug: string; name: string }[];
    const idx = list.findIndex((x) => x.slug === route.slug);
    if (idx >= 0) {
      prevNext = {
        prev:
          idx > 0
            ? { label: list[idx - 1].name, href: `/${route.category}/${list[idx - 1].slug}` }
            : undefined,
        next:
          idx < list.length - 1
            ? { label: list[idx + 1].name, href: `/${route.category}/${list[idx + 1].slug}` }
            : undefined,
      };
    }
  }
  prevNextRef.current = prevNext;

  const renderMain = () => {
    if (route.page === 'home') {
      return <HomePage index={index} onOpenSearch={() => setSearchOpen(true)} />;
    }

    if (route.page === 'not-found') {
      return (
        <div class="reveal" style={{ padding: '40px 0' }}>
          <h1 class="article-title">Page Not Found</h1>
          <p class="article-lead">No wiki article exists at <code>{route.path}</code>.</p>
          <div style={{ marginTop: '16px', display: 'flex', gap: '8px' }}>
            <a href={withBase('/')} class="btn" onClick={(e) => handleLinkClick(e, '/')}>
              Return Home
            </a>
            <button type="button" class="btn btn-ghost" onClick={() => setSearchOpen(true)}>
              Search Wiki (Ctrl K)
            </button>
          </div>
        </div>
      );
    }

    if (loading) {
      return route.page === 'category' ? <TableSkeleton /> : <ArticleSkeleton />;
    }

    if (activeError || !categoryData) {
      return (
        <div style={{ padding: '32px 0' }}>
          <h1 class="article-title">Failed to Load Data</h1>
          <p class="dim" style={{ marginTop: '8px' }}>{activeError ?? 'Unknown error'}</p>
        </div>
      );
    }

    if (route.page === 'category') {
      return <CategoryPage category={route.category} data={categoryData} />;
    }

    // Detail pages
    const findSlug = <T extends { slug: string }>(arr: T[]) =>
      arr.find((x) => x.slug === route.slug);

    switch (route.category) {
      case 'areas': {
        const entry = findSlug(categoryData as AreaEntry[]);
        return entry ? <AreaDetail area={entry} onToc={setTocStable} nav={prevNext} /> : <MissingEntry slug={route.slug} category="areas" />;
      }
      case 'bosses': {
        const entry = findSlug(categoryData as BossEntry[]);
        return entry ? <BossDetail boss={entry} onToc={setTocStable} nav={prevNext} /> : <MissingEntry slug={route.slug} category="bosses" />;
      }
      case 'weapons': {
        const entry = findSlug(categoryData as WeaponEntry[]);
        return entry ? <WeaponDetail weapon={entry} onToc={setTocStable} nav={prevNext} /> : <MissingEntry slug={route.slug} category="weapons" />;
      }
      case 'shields': {
        const entry = findSlug(categoryData as ShieldEntry[]);
        return entry ? <ShieldDetail shield={entry} onToc={setTocStable} nav={prevNext} /> : <MissingEntry slug={route.slug} category="shields" />;
      }
      case 'armor': {
        const list = categoryData as ArmorEntry[];
        const entry = findSlug(list);
        return entry ? <ArmorDetail piece={entry} allArmor={list} onToc={setTocStable} nav={prevNext} /> : <MissingEntry slug={route.slug} category="armor" />;
      }
      case 'items': {
        const entry = findSlug(categoryData as ItemEntry[]);
        return entry ? <ItemDetail item={entry} onToc={setTocStable} nav={prevNext} /> : <MissingEntry slug={route.slug} category="items" />;
      }
      case 'rings': {
        const entry = findSlug(categoryData as RingEntry[]);
        return entry ? <RingDetail ring={entry} onToc={setTocStable} nav={prevNext} /> : <MissingEntry slug={route.slug} category="rings" />;
      }
      case 'spells': {
        const entry = findSlug(categoryData as SpellEntry[]);
        return entry ? <SpellDetail spell={entry} onToc={setTocStable} nav={prevNext} /> : <MissingEntry slug={route.slug} category="spells" />;
      }
      case 'covenants': {
        const entry = findSlug(categoryData as CovenantEntry[]);
        return entry ? <CovenantDetail covenant={entry} onToc={setTocStable} nav={prevNext} /> : <MissingEntry slug={route.slug} category="covenants" />;
      }
      case 'npcs': {
        const entry = findSlug(categoryData as NpcEntry[]);
        return entry ? <NpcDetail npc={entry} onToc={setTocStable} nav={prevNext} /> : <MissingEntry slug={route.slug} category="npcs" />;
      }
      case 'lore': {
        const entry = findSlug(categoryData as LoreMechanicsEntry[]);
        return entry ? <LoreDetail entry={entry} onToc={setTocStable} nav={prevNext} /> : <MissingEntry slug={route.slug} category="lore" />;
      }
    }
  };

  return (
    <CrossLinkProvider value={{ matcher: linkMatcher, currentRoute: currentRouteStr }}>
      <div class="app">
        <Header
          route={route}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((v) => !v)}
          onOpenSearch={() => setSearchOpen(true)}
          hasToc={tocItems.length > 0}
          onOpenToc={() => setTocOpen(true)}
        />

        <div class="app-body">
          <div class={`shell-grid ${route.page === 'home' ? 'no-sidebar' : ''}`}>
            {route.page !== 'home' && <Sidebar route={route} counts={index?.counts} />}
            <main class="main-area">
              <div key={currentRouteStr}>{renderMain()}</div>
            </main>
          </div>
        </div>

        <footer class="site-footer">
          <span>
            Unofficial fan compendium for Dark Souls III (1.15.2 · Base + Ashes of Ariandel + The Ringed City). Not affiliated with FromSoftware or Bandai Namco.
          </span>
          <span>
            <a href={LANDING_URL}>Landing Page</a>
            {' · '}
            <a href={CALC_URL}>Calculator</a>
            {' · '}
            <a href="https://github.com/IttsMichael/ds3-toolkit" target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </span>
        </footer>

        <MobileSidebarDrawer
          open={sidebarOpen}
          route={route}
          counts={index?.counts}
          onClose={() => setSidebarOpen(false)}
        />

        <TocDrawer open={tocOpen} items={tocItems} onClose={() => setTocOpen(false)} />

        <SearchModal
          open={searchOpen}
          entries={index?.entries ?? []}
          onClose={() => setSearchOpen(false)}
        />
      </div>
    </CrossLinkProvider>
  );
}

function MissingEntry({ slug, category }: { slug: string; category: string }) {
  return (
    <div class="reveal" style={{ padding: '32px 0' }}>
      <h1 class="article-title">Entry Not Found</h1>
      <p class="article-lead">
        No entry with slug <code>{slug}</code> exists in <strong>{category}</strong>.
      </p>
      <div style={{ marginTop: '16px' }}>
        <a href={withBase(`/${category}`)} class="btn" onClick={(e) => handleLinkClick(e, `/${category}`)}>
          Back to {category}
        </a>
      </div>
    </div>
  );
}

export function App() {
  return (
    <ToastProvider>
      <WikiShell />
    </ToastProvider>
  );
}
