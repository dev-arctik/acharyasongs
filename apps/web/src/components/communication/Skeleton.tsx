// apps/web/src/components/communication/Skeleton.tsx
// Loading placeholders that mirror the final layout. A centred spinner on a blank page tells
// the reader nothing about what is coming; a shaped skeleton does, and avoids layout shift.

interface Props {
  /** "thumb" is a square the size of small cover art, for list rows; it ignores width. */
  variant?: "text" | "title" | "block" | "thumb";
  width?: string;
  className?: string;
}

const HEIGHTS = { text: "h-4", title: "h-7", block: "h-24", thumb: "size-12 shrink-0" } as const;

function Skeleton({ variant = "text", width = "100%", className = "" }: Props) {
  return (
    <div
      aria-hidden="true"
      style={variant === "thumb" ? undefined : { width }}
      className={`animate-pulse rounded-sm bg-surface-hover ${HEIGHTS[variant]} ${className}`}
    />
  );
}

export default Skeleton;
