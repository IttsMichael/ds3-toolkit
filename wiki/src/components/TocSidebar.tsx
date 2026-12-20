import { useEffect, useState } from 'preact/hooks';
import { CloseIcon } from './Icons';

export interface TocItem {
  id: string;
  label: string;
}

export function useActiveSection(items: TocItem[]): string {
  const [active, setActive] = useState<string>(items[0]?.id ?? '');

  useEffect(() => {
    if (items.length === 0) return;
    setActive(items[0].id);

    const elements = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActive(visible[0].target.id);
        }
      },
      { rootMargin: '-72px 0px -62% 0px', threshold: 0.05 },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [items.map((i) => i.id).join('|')]);

  return active;
}

export function TocSidebar({ items }: { items: TocItem[] }) {
  const active = useActiveSection(items);
  if (items.length === 0) return null;

  return (
    <aside class="toc-sidebar" aria-label="Table of contents">
      <div class="toc-heading">On this page</div>
      <ul class="toc-list">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              class={active === item.id ? 'active' : undefined}
              onClick={(e) => {
                e.preventDefault();
                const el = document.getElementById(item.id);
                if (el) {
                  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  history.replaceState(null, '', `#${item.id}`);
                }
              }}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}

export function TocDrawer({
  open,
  items,
  onClose,
}: {
  open: boolean;
  items: TocItem[];
  onClose: () => void;
}) {
  const active = useActiveSection(items);
  if (!open || items.length === 0) return null;

  return (
    <>
      <div class="drawer-backdrop" onClick={onClose} />
      <aside class="drawer-panel right" aria-label="Table of contents drawer">
        <div class="drawer-head">
          <strong class="toc-heading" style={{ marginBottom: 0 }}>
            On this page
          </strong>
          <button type="button" class="icon-btn" onClick={onClose} aria-label="Close table of contents">
            <CloseIcon size={16} />
          </button>
        </div>
        <ul class="toc-list">
          {items.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                class={active === item.id ? 'active' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  onClose();
                  const el = document.getElementById(item.id);
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </aside>
    </>
  );
}
