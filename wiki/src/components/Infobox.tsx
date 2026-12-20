import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import type { DlcTag } from '../types/wiki';
import { DLC_LABELS } from '../lib/meta';
import { CheckIcon, LinkIcon } from './Icons';
import { useToast } from './Toast';

export interface InfoboxRow {
  label: string;
  value: ComponentChildren;
}

export function DlcBadge({ dlc }: { dlc: DlcTag }) {
  const cls = dlc === 'aoa' ? 'tag tag-dlc-aoa' : dlc === 'trc' ? 'tag tag-dlc-trc' : 'tag';
  return <span class={cls}>{DLC_LABELS[dlc]}</span>;
}

export function CopyLinkButton({ label = 'Copy link' }: { label?: string }) {
  const [copied, setCopied] = useState(false);
  const toast = useToast();

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.push('Page link copied to clipboard');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.push('Could not access clipboard', 'error');
    }
  };

  return (
    <button type="button" class="btn btn-sm btn-ghost" onClick={onCopy} title={label}>
      <span key={copied ? 'ok' : 'link'} class="icon-swap-enter">
        {copied ? <CheckIcon size={13} /> : <LinkIcon size={13} />}
      </span>
      <span class="text-swap" key={copied ? 'copied' : 'idle'}>
        {copied ? 'Copied' : label}
      </span>
    </button>
  );
}

export function Infobox({
  title,
  dlc,
  rows,
  footer,
}: {
  title: string;
  dlc: DlcTag;
  rows: InfoboxRow[];
  footer?: ComponentChildren;
}) {
  return (
    <aside class="infobox" aria-label={`${title} quick facts`}>
      <div class="infobox-head">
        <span class="infobox-title">{title}</span>
        <DlcBadge dlc={dlc} />
      </div>
      <table class="infobox-table">
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              <td>{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {footer && (
        <div style={{ padding: '10px 14px', background: 'var(--band-subtle)' }}>
          {footer}
        </div>
      )}
    </aside>
  );
}
