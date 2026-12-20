import { handleLinkClick, withBase } from '../lib/router';

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <a href={withBase('/')} onClick={(e) => handleLinkClick(e, '/')}>
        Home
      </a>
      {items.map((item, idx) => (
        <span key={item.label} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          <span class="sep" aria-hidden="true">/</span>
          {item.href && idx < items.length - 1 ? (
            <a href={withBase(item.href)} onClick={(e) => handleLinkClick(e, item.href!)}>
              {item.label}
            </a>
          ) : (
            <span class="crumb-current" aria-current="page">
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}
