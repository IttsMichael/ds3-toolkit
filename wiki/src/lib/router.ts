import { useEffect, useState } from 'preact/hooks';
import type { CategoryKey, RouteCategory } from '../types/wiki';

export type Route =
  | { page: 'home' }
  | { page: 'category'; category: RouteCategory }
  | { page: 'detail'; category: RouteCategory; slug: string }
  | { page: 'not-found'; path: string };

export const ROUTE_TO_CHUNK: Record<RouteCategory, CategoryKey> = {
  areas: 'areas',
  bosses: 'bosses',
  weapons: 'weapons',
  shields: 'shields',
  armor: 'armor',
  items: 'items',
  rings: 'rings',
  spells: 'spells',
  covenants: 'covenants',
  npcs: 'npcs',
  lore: 'lore-mechanics',
};

export const CHUNK_TO_ROUTE: Record<CategoryKey, RouteCategory> = {
  areas: 'areas',
  bosses: 'bosses',
  weapons: 'weapons',
  shields: 'shields',
  armor: 'armor',
  items: 'items',
  rings: 'rings',
  spells: 'spells',
  covenants: 'covenants',
  npcs: 'npcs',
  'lore-mechanics': 'lore',
};

const VALID_CATEGORIES = new Set<string>(Object.keys(ROUTE_TO_CHUNK));

const ROOT_BASE = (import.meta.env.BASE_URL ?? '/').replace(/\/$/, '');
const BASE = `${ROOT_BASE}/wiki`;
export const LANDING_URL = `${ROOT_BASE}/`;
export const CALC_URL = `${ROOT_BASE}/calc/`;

export function withBase(path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${BASE}${clean}`;
}

export function stripBase(pathname: string): string {
  if (BASE && pathname.startsWith(BASE)) {
    const rest = pathname.slice(BASE.length);
    return rest.startsWith('/') ? rest : `/${rest}`;
  }
  return pathname || '/';
}

export function parsePath(pathname: string): Route {
  const clean = stripBase(pathname).replace(/\/+$/, '') || '/';
  if (clean === '/' || clean === '/index.html') {
    return { page: 'home' };
  }

  const parts = clean.slice(1).split('/').filter(Boolean);
  const first = parts[0];

  if (VALID_CATEGORIES.has(first)) {
    const category = first as RouteCategory;
    if (parts.length === 1) {
      return { page: 'category', category };
    }
    if (parts.length === 2) {
      return { page: 'detail', category, slug: decodeURIComponent(parts[1]) };
    }
  }

  return { page: 'not-found', path: clean };
}

const listeners = new Set<() => void>();

export function navigate(path: string, replace = false): void {
  const target = withBase(path);
  const current = window.location.pathname + window.location.search + window.location.hash;
  if (target === current) return;

  if (replace) {
    window.history.replaceState(null, '', target);
  } else {
    window.history.pushState(null, '', target);
  }
  for (const fn of listeners) fn();
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parsePath(window.location.pathname));

  useEffect(() => {
    const sync = () => {
      setRoute(parsePath(window.location.pathname));
      if (!window.location.hash) {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
    };
    listeners.add(sync);
    window.addEventListener('popstate', sync);
    return () => {
      listeners.delete(sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);

  return route;
}

export function handleLinkClick(e: MouseEvent, href: string): void {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
    return;
  }
  e.preventDefault();
  navigate(href);
}
