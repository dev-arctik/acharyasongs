// apps/web/src/components/selection/Chip.tsx
// A small toggleable control — filters, and the follow button on a performer.
// Selection is carried by text and a mark, never by colour alone (WCAG 1.4.1).

import type { ButtonHTMLAttributes, ReactNode } from "react";

import { CheckIcon } from "../icons";

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-pressed"> {
  selected?: boolean;
  children: ReactNode;
}

function Chip({ selected = false, children, className = "", ...rest }: Props) {
  const look = selected
    ? "bg-surface-accent border-accent text-ink"
    : "bg-surface-raised border-border-interactive text-ink hover:border-ink";
  return (
    <button
      {...rest}
      aria-pressed={selected}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-pill border px-4 text-caption font-medium transition-colors ${look} ${className}`}
    >
      {selected && <CheckIcon size="sm" className="text-accent" />}
      {children}
    </button>
  );
}

export default Chip;
