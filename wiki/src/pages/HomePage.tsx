import type { CategoryKey, SearchIndexPayload } from '../types/wiki';
import { CATEGORY_BY_ROUTE, HOME_PILLARS } from '../lib/meta';
import { handleLinkClick, withBase } from '../lib/router';
import { prefetchCategory } from '../lib/data-loader';
import { CategoryIcon, SearchIcon } from '../components/Icons';

export function HomePage({
  index,
  onOpenSearch,
}: {
  index: SearchIndexPayload | null;
  onOpenSearch: () => void;
}) {
  const totalEntries = index?.entries.length ?? 0;

  return (
    <div class="reveal">
      <section class="home-hero">
        <h1 class="home-title">Dark Souls III Wiki</h1>
        <p class="home-sub">
          Base Game · Ashes of Ariandel · The Ringed City · Patch 1.15.2
          {totalEntries > 0 ? ` · ${totalEntries} entries` : ''}
        </p>

        <div class="home-search-bar">
          <button type="button" class="home-search-btn" onClick={onOpenSearch}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <SearchIcon size={16} />
              <span>Search…</span>
            </span>
            <kbd class="kbd">Ctrl K</kbd>
          </button>
          <a
            href={withBase('/areas/cemetery-of-ash')}
            class="btn"
            onClick={(e) => handleLinkClick(e, '/areas/cemetery-of-ash')}
          >
            Walkthrough
          </a>
        </div>
      </section>

      <section aria-label="Wiki Categories">
        <div class="pillar-grid">
          {HOME_PILLARS.map((pillar) => {
            const countSum = pillar.routes.reduce((sum, r) => {
              const key = CATEGORY_BY_ROUTE[r].key as CategoryKey;
              return sum + (index?.counts[key] ?? 0);
            }, 0);

            return (
              <article key={pillar.title} class="pillar-card">
                <div class="pillar-head">
                  <h2>
                    <a
                      href={withBase(`/${pillar.primaryRoute}`)}
                      class="learn-link"
                      onMouseEnter={() => prefetchCategory(CATEGORY_BY_ROUTE[pillar.primaryRoute].key)}
                      onClick={(e) => handleLinkClick(e, `/${pillar.primaryRoute}`)}
                    >
                      <CategoryIcon category={CATEGORY_BY_ROUTE[pillar.primaryRoute].key} size={18} />
                      <span>{pillar.title}</span>
                      <span class="learn-arrow" aria-hidden="true">→</span>
                    </a>
                  </h2>
                  {countSum > 0 && <span class="tag">{countSum}</span>}
                </div>

                {pillar.routes.length > 1 && (
                  <div class="pillar-links">
                    {pillar.routes.map((r) => {
                      const meta = CATEGORY_BY_ROUTE[r];
                      const c = index?.counts[meta.key];
                      return (
                        <a
                          key={r}
                          href={withBase(`/${r}`)}
                          class="btn btn-sm btn-ghost"
                          onMouseEnter={() => prefetchCategory(meta.key)}
                          onClick={(e) => handleLinkClick(e, `/${r}`)}
                        >
                          {meta.shortLabel}
                          {typeof c === 'number' && <span class="count">{c}</span>}
                        </a>
                      );
                    })}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <section class="wiki-section">
        <h2>Quick Links</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 16px' }}>
          {[
            ['Claymore', '/weapons/claymore'],
            ['Slave Knight Gael', '/bosses/slave-knight-gael'],
            ['Sister Friede', '/bosses/sister-friede'],
            ['Darkeater Midir', '/bosses/darkeater-midir'],
            ['Siegward of Catarina', '/npcs/siegward-of-catarina'],
            ['Anri of Astora', '/npcs/anri-of-astora'],
            ['High Wall of Lothric', '/areas/high-wall-of-lothric'],
            ['Soft Caps & Scaling', '/lore/soft-caps-and-scaling'],
          ].map(([label, href]) => (
            <a
              key={href}
              href={withBase(href)}
              class="btn btn-sm btn-ghost"
              onClick={(e) => handleLinkClick(e, href)}
            >
              {label}
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
