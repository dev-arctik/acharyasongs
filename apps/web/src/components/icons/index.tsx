// apps/web/src/components/icons/index.tsx
// The drawn set. Each icon is a shape on the 24-unit grid; Icon.tsx owns size, stroke and colour.
// Keep this small: an icon earns its place by naming a verb the app actually has.

import Icon, { type IconSize } from "./Icon";

interface P {
  size?: IconSize;
  className?: string;
}

/* ---- transport. Solid, because they are the app's primary actions and outlines read as weaker. */

export const PlayIcon = ({ size, className }: P) => (
  <Icon size={size} className={className} filled>
    {/* Nudged right of centre: a triangle's optical centre sits left of its bounding box. */}
    <path d="M8.5 5.4v13.2a.9.9 0 0 0 1.38.76l10.1-6.6a.9.9 0 0 0 0-1.52L9.88 4.64A.9.9 0 0 0 8.5 5.4Z" />
  </Icon>
);

export const PauseIcon = ({ size, className }: P) => (
  <Icon size={size} className={className} filled>
    <rect x="6.5" y="5" width="4" height="14" rx="1.2" />
    <rect x="13.5" y="5" width="4" height="14" rx="1.2" />
  </Icon>
);

export const ShuffleIcon = ({ size, className }: P) => (
  <Icon size={size} className={className}>
    <path d="M3 7h3.2a4 4 0 0 1 3.3 1.8l5 7.4A4 4 0 0 0 17.8 18H21" />
    <path d="M3 17h3.2a4 4 0 0 0 3.3-1.8l.9-1.3" />
    <path d="M13.6 9.1l.9-1.3A4 4 0 0 1 17.8 6H21" />
    <path d="M18.5 3.5 21 6l-2.5 2.5" />
    <path d="M18.5 15.5 21 18l-2.5 2.5" />
  </Icon>
);

export const PreviousIcon = ({ size, className }: P) => (
  <Icon size={size} className={className} filled>
    <path d="M7.5 5.2a1 1 0 0 0-1 1v11.6a1 1 0 0 0 1 1h1.2a1 1 0 0 0 1-1V6.2a1 1 0 0 0-1-1Z" />
    <path d="M18.6 5.5 11.3 11a1.2 1.2 0 0 0 0 2l7.3 5.5a.8.8 0 0 0 1.3-.66V6.16a.8.8 0 0 0-1.3-.66Z" />
  </Icon>
);

export const NextIcon = ({ size, className }: P) => (
  <Icon size={size} className={className} filled>
    <path d="M15.3 5.2a1 1 0 0 1 1 1v11.6a1 1 0 0 1-1 1h-1.2a1 1 0 0 1-1-1V6.2a1 1 0 0 1 1-1Z" />
    <path d="M5.4 5.5 12.7 11a1.2 1.2 0 0 1 0 2l-7.3 5.5A.8.8 0 0 1 4.1 17.84V6.16a.8.8 0 0 1 1.3-.66Z" />
  </Icon>
);

/** A circular arrow with the skip amount inside — the number is the affordance, not decoration. */
export const SkipBackIcon = ({ size, className, seconds = 20 }: P & { seconds?: number }) => (
  <Icon size={size} className={className}>
    <path d="M12 6a8 8 0 1 1-7.4 5" />
    <path d="M4.2 3.6v4h4" />
    <text x="12" y="15.4" textAnchor="middle" fontSize="7.5" fill="currentColor" stroke="none" fontWeight="600">
      {seconds}
    </text>
  </Icon>
);

export const SkipForwardIcon = ({ size, className, seconds = 20 }: P & { seconds?: number }) => (
  <Icon size={size} className={className}>
    <path d="M12 6a8 8 0 1 0 7.4 5" />
    <path d="M19.8 3.6v4h-4" />
    <text x="12" y="15.4" textAnchor="middle" fontSize="7.5" fill="currentColor" stroke="none" fontWeight="600">
      {seconds}
    </text>
  </Icon>
);

export const RepeatIcon = ({ size, className, one = false }: P & { one?: boolean }) => (
  <Icon size={size} className={className}>
    <path d="M4 9.5A3.5 3.5 0 0 1 7.5 6h9" />
    <path d="M14 3.5 16.8 6 14 8.5" />
    <path d="M20 14.5a3.5 3.5 0 0 1-3.5 3.5h-9" />
    <path d="M10 12.5 7.2 15l2.8 2.5" />
    {one && (
      <text x="12" y="14.6" textAnchor="middle" fontSize="8" fill="currentColor" stroke="none" fontWeight="700">
        1
      </text>
    )}
  </Icon>
);

export const QueueIcon = ({ size, className }: P) => (
  <Icon size={size} className={className}>
    <path d="M4 7h11M4 12h11M4 17h7" />
    <path d="M17.5 12.5v6.2" />
    <circle cx="15.6" cy="18.8" r="1.9" />
    <path d="M17.5 12.5c1.2.5 2.4.6 3.5.3" />
  </Icon>
);

export const SleepIcon = ({ size, className }: P) => (
  <Icon size={size} className={className}>
    <circle cx="12" cy="13" r="7.5" />
    <path d="M12 9.2V13l2.6 1.6" />
    <path d="M9 2.5h6" />
  </Icon>
);

/* ---- navigation */

export const HomeIcon = ({ size, className }: P) => (
  <Icon size={size} className={className}>
    <path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-8.5Z" />
    <path d="M9.5 20.5v-5.5h5v5.5" />
  </Icon>
);

export const SearchIcon = ({ size, className }: P) => (
  <Icon size={size} className={className}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4.5 4.5" />
  </Icon>
);

export const LibraryIcon = ({ size, className }: P) => (
  <Icon size={size} className={className}>
    {/* Stacked spines — a shelf, not a hamburger. */}
    <rect x="4" y="4" width="3.5" height="16" rx="1" />
    <rect x="9.5" y="4" width="3.5" height="16" rx="1" />
    <path d="m16.4 5.6 3.3 14.1a1 1 0 0 1-.74 1.2l-1.1.26" />
  </Icon>
);

export const SingersIcon = ({ size, className }: P) => (
  <Icon size={size} className={className}>
    {/* A voice, not a person: a mic capsule on a stand. */}
    <rect x="9" y="3" width="6" height="10" rx="3" />
    <path d="M6 11a6 6 0 0 0 12 0" />
    <path d="M12 17v4" />
  </Icon>
);

export const SongsIcon = ({ size, className }: P) => (
  <Icon size={size} className={className}>
    {/* A note over a line of text: the songs, as opposed to the people who sing or wrote them. */}
    <path d="M9 17V5l11-2v12" />
    <circle cx="6.5" cy="17.5" r="2.5" />
    <circle cx="17.5" cy="15.5" r="2.5" />
  </Icon>
);

export const AcaryasIcon = ({ size, className }: P) => (
  <Icon size={size} className={className}>
    {/* A quill: these are the people who WROTE the songs, against the mic that sings them. */}
    <path d="M4 20c6.5-1 10-4.5 11.5-9" />
    <path d="M20 3.5c.6 5.2-1.3 9.4-5 11.4-2.3 1.2-4.8 1-6.2-.6-1.3-1.5-1.1-3.7.4-5.2C11.6 6.6 15.8 4.4 20 3.5Z" />
  </Icon>
);

export const BooksIcon = ({ size, className }: P) => (
  <Icon size={size} className={className}>
    <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5Z" />
    <path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5Z" />
  </Icon>
);

/* ---- actions */

export const SaveIcon = ({ size, className, filled = false }: P & { filled?: boolean }) => (
  <Icon size={size} className={className} filled={filled}>
    {filled ? (
      <path d="M12 20.3 4.7 13a4.6 4.6 0 0 1 6.5-6.5l.8.8.8-.8A4.6 4.6 0 0 1 19.3 13Z" />
    ) : (
      <path d="M12 20.3 4.7 13a4.6 4.6 0 0 1 6.5-6.5l.8.8.8-.8A4.6 4.6 0 0 1 19.3 13Z" />
    )}
  </Icon>
);

export const CheckIcon = ({ size, className }: P) => (
  <Icon size={size} className={className}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Icon>
);

export const PlusIcon = ({ size, className }: P) => (
  <Icon size={size} className={className}>
    <path d="M12 5v14M5 12h14" />
  </Icon>
);

export const CloseIcon = ({ size, className }: P) => (
  <Icon size={size} className={className}>
    <path d="m6 6 12 12M18 6 6 18" />
  </Icon>
);

export const ChevronDownIcon = ({ size, className }: P) => (
  <Icon size={size} className={className}>
    <path d="m6 9.5 6 6 6-6" />
  </Icon>
);

export const ChevronRightIcon = ({ size, className }: P) => (
  <Icon size={size} className={className}>
    <path d="m9.5 6 6 6-6 6" />
  </Icon>
);

/** Lines of text with one emphasised — lyrics, not a generic document. */
export const LyricsIcon = ({ size, className }: P) => (
  <Icon size={size} className={className}>
    <path d="M4 6h16" />
    <path d="M4 10.5h11" />
    <path d="M4 15h16" />
    <path d="M4 19.5h8" />
  </Icon>
);

/* ---- reading */

export const TextSizeIcon = ({ size, className }: P) => (
  <Icon size={size} className={className}>
    <path d="M3 18.5 8 5.5l5 13" />
    <path d="M4.8 14.5h6.4" />
    <path d="M15 18.5 18 10l3 8.5" />
    <path d="M16.1 16h3.8" />
  </Icon>
);

export const TranslationIcon = ({ size, className }: P) => (
  <Icon size={size} className={className}>
    {/* Two scripts meeting — the app's actual subject. */}
    <path d="M3.5 6h7" />
    <path d="M7 4.5V6c0 3.6-1.6 6.4-3.5 7.8" />
    <path d="M5 10.4c1 2 2.8 3.2 5 3.6" />
    <path d="m12.5 20 4-10 4 10" />
    <path d="M13.9 16.8h5.2" />
  </Icon>
);

export const NightIcon = ({ size, className }: P) => (
  <Icon size={size} className={className}>
    <path d="M20 13.4A8 8 0 0 1 10.6 4a8.2 8.2 0 1 0 9.4 9.4Z" />
  </Icon>
);

export const DayIcon = ({ size, className }: P) => (
  <Icon size={size} className={className}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
  </Icon>
);

export { default as Icon } from "./Icon";
