import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { CategoryKey, SearchIndexEntry } from '../types/wiki';
import { CATEGORIES, CATEGORY_BY_KEY, DLC_SHORT } from '../lib/meta';
import { searchEntries } from '../lib/search';
import { navigate } from '../lib/router';
import { CloseIcon, SearchIcon } from './Icons';

export function SearchModal({
  open,
  entries,
  onClose,
}: {
  open: boolean;
  entries: SearchIndexEntry[];
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryKey | 'all'>('all');
  const [activeIdx, setActiveIdx] = useState(0);
  const [shake, setShake] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const results = useMemo(
    () => searchEntries(entries, query, category, 35),
    [entries, query, category],
  );

  useEffect(() => {
    if (open) {
      setActiveIdx(0);
      window.setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query, category]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((i) => Math.min(Math.max(0, results.length - 1), i + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const picked = results[activeIdx];
        if (picked) {
          onClose();
          navigate(picked.entry.route);
        } else {
          setShake(true);
          window.setTimeout(() => setShake(false), 300);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, results, activeIdx, onClose]);

  useEffect(() => {
    const activeEl = listRef.current?.querySelector<HTMLElement>('.search-item.active');
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIdx]);

  if (!open) return null;

  return (
    <div
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Global wiki search"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div class={`search-modal ${shake ? 'shake' : ''}`}>
        <div class="search-modal-head">
          <div class="search-input-wrap with-icon">
            <SearchIcon size={16} class="input-icon" />
            <input
              ref={inputRef}
              type="search"
              placeholder="Search weapons, bosses, areas, NPCs, spells, rings, lore..."
              value={query}
              onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
              aria-label="Search Dark Souls 3 Wiki"
            />
            <button
              type="button"
              class={`clear-btn ${query ? 'visible' : ''}`}
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              tabIndex={query ? 0 : -1}
            >
              <CloseIcon size={14} />
            </button>
          </div>
        </div>

        <div class="search-modal-filters" role="tablist" aria-label="Filter by category">
          <button
            type="button"
            class={`infusion-tab ${category === 'all' ? 'active' : ''}`}
            onClick={() => setCategory('all')}
          >
            All
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              type="button"
              class={`infusion-tab ${category === c.key ? 'active' : ''}`}
              onClick={() => setCategory(c.key)}
            >
              {c.shortLabel}
            </button>
          ))}
        </div>

        <div class="search-modal-list" ref={listRef}>
          {results.length === 0 ? (
            <div style={{ padding: '28px 16px', textAlign: 'center' }} class="dim">
              No entries match "{query}". Try a broader name or clear the category filter.
            </div>
          ) : (
            results.map(({ entry }, idx) => (
              <button
                key={entry.id}
                type="button"
                class={`search-item ${idx === activeIdx ? 'active' : ''}`}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => {
                  onClose();
                  navigate(entry.route);
                }}
              >
                <div class="search-item-top">
                  <span class="search-item-name">{entry.name}</span>
                  <span style={{ display: 'inline-flex', gap: '6px', alignItems: 'center' }}>
                    {entry.dlc !== 'base' && (
                      <span class={`tag ${entry.dlc === 'aoa' ? 'tag-dlc-aoa' : 'tag-dlc-trc'}`}>
                        {DLC_SHORT[entry.dlc]}
                      </span>
                    )}
                    <span class="tag">{CATEGORY_BY_KEY[entry.category]?.shortLabel ?? entry.category}</span>
                  </span>
                </div>
                <div class="search-item-snippet">
                  {entry.subtitle ? `${entry.subtitle}: ` : ''}
                  {entry.snippet}
                </div>
              </button>
            ))
          )}
        </div>

        <div class="search-modal-foot">
          <span>
            <span class="num-pop" key={results.length}>{results.length}</span> shown
          </span>
          <span style={{ display: 'inline-flex', gap: '10px', alignItems: 'center' }}>
            <span><kbd class="kbd">↑</kbd><kbd class="kbd">↓</kbd> navigate</span>
            <span><kbd class="kbd">↵</kbd> open</span>
            <span><kbd class="kbd">Esc</kbd> close</span>
          </span>
        </div>
      </div>
    </div>
  );
}
