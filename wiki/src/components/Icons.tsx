import type { ComponentChildren } from 'preact';

interface IconProps {
  size?: number;
  class?: string;
}

function Svg({ size = 16, class: cls, children }: IconProps & { children: ComponentChildren }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
      class={cls}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function BonfireIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 2v12" />
      <path d="M9 5h6" />
      <path d="M8.5 14.5C7 16 7 18.5 9 20c-.5-1.5.5-2.5 1.5-3 .5 1.5 2 2 1.5 4 2.5-1 4-3 3.5-5.5-.3-1.3-1-2.2-1.8-3" />
      <path d="M5 21h14" />
    </Svg>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </Svg>
  );
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M19 12H5" />
      <path d="m12 19-7-7 7-7" />
    </Svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </Svg>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </Svg>
  );
}

export function ListIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M8 6h12" />
      <path d="M8 12h12" />
      <path d="M8 18h12" />
      <circle cx="4" cy="6" r="1" fill="currentColor" />
      <circle cx="4" cy="12" r="1" fill="currentColor" />
      <circle cx="4" cy="18" r="1" fill="currentColor" />
    </Svg>
  );
}

export function LinkIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M10 13a5 5 0 0 0 7.07 0l2.83-2.83a5 5 0 0 0-7.07-7.07L11.4 4.5" />
      <path d="M14 11a5 5 0 0 0-7.07 0L4.1 13.83a5 5 0 0 0 7.07 7.07l1.42-1.42" />
    </Svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5 13l4 4L19 7" />
    </Svg>
  );
}

export function WarningIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M10.3 3.6 1.8 18.4A2 2 0 0 0 3.5 21h17a2 2 0 0 0 1.7-2.6L13.7 3.6a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </Svg>
  );
}

export function SwordIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M14.5 17.5 3 6V3h3l11.5 11.5" />
      <path d="M13 19l6-6" />
      <path d="m16 16 4 4" />
      <path d="m19 21 2-2" />
    </Svg>
  );
}

export function ShieldIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 3 4 6v6c0 5 3.4 8.4 8 9.8 4.6-1.4 8-4.8 8-9.8V6l-8-3Z" />
    </Svg>
  );
}

export function SkullIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 3a8 8 0 0 0-8 8c0 2.6 1.3 4.8 3.2 6.2V20h9.6v-2.8C18.7 15.8 20 13.6 20 11a8 8 0 0 0-8-8Z" />
      <circle cx="9" cy="11.5" r="1.4" fill="currentColor" />
      <circle cx="15" cy="11.5" r="1.4" fill="currentColor" />
      <path d="M10 17v3M14 17v3" />
    </Svg>
  );
}

export function MapIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2V6Z" />
      <path d="M9 4v14" />
      <path d="M15 6v14" />
    </Svg>
  );
}

export function RingIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="14" r="6" />
      <path d="M9.5 8.5 12 4l2.5 4.5" />
    </Svg>
  );
}

export function ScrollIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M6 4h11a3 3 0 0 1 0 6H9" />
      <path d="M9 4v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h4Z" />
      <path d="M9 10h8v8a2 2 0 0 1-2 2H7" />
    </Svg>
  );
}

export function UsersIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
      <circle cx="16.5" cy="9" r="2.5" />
      <path d="M16.5 14.5c2.5 0 4.5 2 4.5 4.5" />
    </Svg>
  );
}

export function BookIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Z" />
      <path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20" />
    </Svg>
  );
}

export function FlameIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 2c1 4-2 5.5-2 9a4 4 0 0 0 8 0c0-3-1.5-5.5-3-7 0 2-1.2 3-2 3 .3-2-.2-3.7-1-5Z" />
      <path d="M8.5 11.5C7 13 6 14.8 6 16.5A6 6 0 0 0 18 16.5" />
    </Svg>
  );
}

export function BoltIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
    </Svg>
  );
}

export function SparkIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8" />
    </Svg>
  );
}

export function MoonIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z" />
    </Svg>
  );
}

export function DropIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 3s6 6.8 6 11a6 6 0 1 1-12 0c0-4.2 6-11 6-11Z" />
    </Svg>
  );
}

export function FrostIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 2v20M4.9 6.5l14.2 11M19.1 6.5 4.9 17.5" />
    </Svg>
  );
}

export function DamageTypeIcon({ type, size = 14 }: { type: string; size?: number }) {
  switch (type.toLowerCase()) {
    case 'fire':
      return <FlameIcon size={size} />;
    case 'lightning':
      return <BoltIcon size={size} />;
    case 'magic':
      return <SparkIcon size={size} />;
    case 'dark':
      return <MoonIcon size={size} />;
    case 'bleed':
    case 'poison':
      return <DropIcon size={size} />;
    case 'frost':
      return <FrostIcon size={size} />;
    default:
      return <SwordIcon size={size} />;
  }
}

export function CategoryIcon({ category, size = 16 }: { category: string; size?: number }) {
  switch (category) {
    case 'areas':
      return <MapIcon size={size} />;
    case 'bosses':
      return <SkullIcon size={size} />;
    case 'weapons':
      return <SwordIcon size={size} />;
    case 'shields':
    case 'armor':
      return <ShieldIcon size={size} />;
    case 'rings':
      return <RingIcon size={size} />;
    case 'spells':
      return <SparkIcon size={size} />;
    case 'covenants':
      return <BonfireIcon size={size} />;
    case 'items':
      return <ScrollIcon size={size} />;
    case 'npcs':
      return <UsersIcon size={size} />;
    default:
      return <BookIcon size={size} />;
  }
}
