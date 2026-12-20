import type { CategoryDataMap, CategoryKey, SearchIndexPayload } from '../types/wiki';
import { withBase } from './router';

const categoryCache = new Map<CategoryKey, Promise<CategoryDataMap[CategoryKey]>>();
const resolvedCache = new Map<CategoryKey, CategoryDataMap[CategoryKey]>();
let searchIndexPromise: Promise<SearchIndexPayload> | null = null;
let searchIndexResolved: SearchIndexPayload | null = null;

async function fetchJson<T>(relativePath: string): Promise<T> {
  const url = withBase(relativePath);
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to load ${relativePath} (HTTP ${res.status})`);
  }
  return (await res.json()) as T;
}

export function loadSearchIndex(): Promise<SearchIndexPayload> {
  if (searchIndexResolved) return Promise.resolve(searchIndexResolved);
  if (!searchIndexPromise) {
    searchIndexPromise = fetchJson<SearchIndexPayload>('/data/search-index.json')
      .then((data) => {
        searchIndexResolved = data;
        return data;
      })
      .catch((err) => {
        searchIndexPromise = null;
        throw err;
      });
  }
  return searchIndexPromise;
}

export function getCachedSearchIndex(): SearchIndexPayload | null {
  return searchIndexResolved;
}

export function loadCategory<K extends CategoryKey>(category: K): Promise<CategoryDataMap[K]> {
  const cached = resolvedCache.get(category);
  if (cached) return Promise.resolve(cached as CategoryDataMap[K]);

  const inflight = categoryCache.get(category);
  if (inflight) return inflight as Promise<CategoryDataMap[K]>;

  const promise = fetchJson<CategoryDataMap[K]>(`/data/${category}.json`)
    .then((data) => {
      resolvedCache.set(category, data);
      return data;
    })
    .catch((err) => {
      categoryCache.delete(category);
      throw err;
    });

  categoryCache.set(category, promise as Promise<CategoryDataMap[CategoryKey]>);
  return promise;
}

export function getCachedCategory<K extends CategoryKey>(category: K): CategoryDataMap[K] | null {
  return (resolvedCache.get(category) as CategoryDataMap[K] | undefined) ?? null;
}

export function prefetchCategory(category: CategoryKey): void {
  if (!resolvedCache.has(category) && !categoryCache.has(category)) {
    void loadCategory(category).catch(() => {});
  }
}
