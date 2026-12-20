import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { CloseIcon } from './Icons';

export interface ColumnDef<T> {
  key: string;
  label: string;
  align?: 'left' | 'right' | 'center';
  sortValue?: (row: T) => string | number;
  render: (row: T) => ComponentChildren;
}

export interface FacetDef<T> {
  key: string;
  label: string;
  options: { value: string; label: string }[];
  predicate: (row: T, value: string) => boolean;
}

export function DataTable<T>({
  rows,
  columns,
  facets = [],
  searchPlaceholder = 'Name or keyword…',
  searchText,
  defaultSortKey,
  defaultSortDir = 'asc',
  rowKey,
  groupBy,
  contextNote,
}: {
  rows: T[];
  columns: ColumnDef<T>[];
  facets?: FacetDef<T>[];
  searchPlaceholder?: string;
  searchText: (row: T) => string;
  defaultSortKey?: string;
  defaultSortDir?: 'asc' | 'desc';
  rowKey: (row: T) => string;
  groupBy?: (row: T) => string;
  contextNote?: string;
}) {
  const [query, setQuery] = useState('');
  const [facetValues, setFacetValues] = useState<Record<string, string>>({});
  const [sortKey, setSortKey] = useState<string>(defaultSortKey ?? columns[0]?.key ?? '');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>(defaultSortDir);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (document.activeElement?.tagName ?? '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const tokens = q ? q.split(/\s+/) : [];

    return rows.filter((row) => {
      for (const f of facets) {
        const val = facetValues[f.key];
        if (val && val !== 'all' && !f.predicate(row, val)) {
          return false;
        }
      }
      if (tokens.length > 0) {
        const hay = searchText(row).toLowerCase();
        for (const t of tokens) {
          if (!hay.includes(t)) return false;
        }
      }
      return true;
    });
  }, [rows, facets, facetValues, query, searchText]);

  const sorted = useMemo(() => {
    const col = columns.find((c) => c.key === sortKey);
    if (!col?.sortValue) return filtered;
    const getVal = col.sortValue;
    return [...filtered].sort((a, b) => {
      const av = getVal(a);
      const bv = getVal(b);
      let cmp = 0;
      if (typeof av === 'number' && typeof bv === 'number') {
        cmp = av - bv;
      } else {
        cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [filtered, columns, sortKey, sortDir]);

  const grouped = useMemo(() => {
    if (!groupBy || sortKey !== (defaultSortKey ?? columns[0]?.key)) return null;
    const map = new Map<string, T[]>();
    for (const r of sorted) {
      const g = groupBy(r);
      const list = map.get(g);
      if (list) list.push(r);
      else map.set(g, [r]);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [sorted, groupBy, sortKey, defaultSortKey, columns]);

  const activeFilters =
    Boolean(query.trim()) || Object.values(facetValues).some((v) => v && v !== 'all');

  const toggleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  return (
    <div>
      <div class="filter-bar">
        <fieldset class="field field-search">
          <legend>Filter ( / )</legend>
          <div class="search-input-wrap plain">
            <input
              ref={inputRef}
              type="text"
              placeholder={searchPlaceholder}
              value={query}
              onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
              aria-label="Filter table entries"
            />
            <button
              type="button"
              class={`clear-btn ${query ? 'visible' : ''}`}
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear filter"
              tabIndex={query ? 0 : -1}
            >
              <CloseIcon size={13} />
            </button>
          </div>
        </fieldset>

        {facets.map((f) => (
          <fieldset key={f.key} class="field">
            <legend>{f.label}</legend>
            <select
              aria-label={f.label}
              value={facetValues[f.key] ?? 'all'}
              onChange={(e) =>
                setFacetValues((prev) => ({
                  ...prev,
                  [f.key]: (e.target as HTMLSelectElement).value,
                }))
              }
            >
              <option value="all">All</option>
              {f.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </fieldset>
        ))}

        {activeFilters && (
          <button
            type="button"
            class="field-action-btn"
            onClick={() => {
              setQuery('');
              setFacetValues({});
            }}
          >
            Reset
          </button>
        )}
      </div>

      <div class="table-meta">
        <span>
          Showing{' '}
          <strong class="num-pop" key={sorted.length} style={{ color: 'var(--accent)' }}>
            {sorted.length}
          </strong>{' '}
          of {rows.length} entries
        </span>
        {contextNote && <span>{contextNote}</span>}
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              {columns.map((col) => {
                const isSortable = Boolean(col.sortValue);
                const isActive = sortKey === col.key;
                const alignCls =
                  col.align === 'right' ? 'num' : col.align === 'center' ? 'center' : '';
                return (
                  <th
                    key={col.key}
                    class={`${alignCls} ${isSortable ? 'sortable' : ''} ${isActive ? 'active' : ''}`}
                    onClick={isSortable ? () => toggleSort(col.key) : undefined}
                    aria-sort={
                      isActive ? (sortDir === 'asc' ? 'ascending' : 'descending') : undefined
                    }
                  >
                    {col.label}
                    {isSortable && isActive && (
                      <span class="sort-ind" aria-hidden="true">
                        {sortDir === 'asc' ? '▲' : '▼'}
                      </span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 ? (
              <tr>
                <td colSpan={columns.length} style={{ padding: '28px 12px', textAlign: 'center' }} class="dim">
                  No entries match the current filters.
                </td>
              </tr>
            ) : grouped ? (
              grouped.flatMap(([groupName, groupRows]) => [
                <tr key={`grp-${groupName}`} class="group-band">
                  <td colSpan={columns.length}>
                    {groupName} <span class="count">{groupRows.length}</span>
                  </td>
                </tr>,
                ...groupRows.map((row) => (
                  <tr key={rowKey(row)}>
                    {columns.map((col) => {
                      const alignCls =
                        col.align === 'right' ? 'num' : col.align === 'center' ? 'center' : '';
                      return (
                        <td key={col.key} class={alignCls}>
                          {col.render(row)}
                        </td>
                      );
                    })}
                  </tr>
                )),
              ])
            ) : (
              sorted.map((row) => (
                <tr key={rowKey(row)}>
                  {columns.map((col) => {
                    const alignCls =
                      col.align === 'right' ? 'num' : col.align === 'center' ? 'center' : '';
                    return (
                      <td key={col.key} class={alignCls}>
                        {col.render(row)}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
