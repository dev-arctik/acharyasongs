// apps/web/src/components/input/SearchField.tsx
// The search input. Always carries a real <label> — a placeholder is not a label, it
// disappears on focus and fails contrast.

import type { InputHTMLAttributes } from "react";
import { useId } from "react";

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
  /** Visually hides the label while keeping it for screen readers. */
  hideLabel?: boolean;
}

function SearchField({ label, hideLabel = false, className = "", ...rest }: Props) {
  const id = useId();
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label htmlFor={id} className={hideLabel ? "sr-only" : "text-caption text-muted"}>
        {label}
      </label>
      <input
        {...rest}
        id={id}
        type="search"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        className="min-h-11 w-full rounded-pill border border-border-interactive bg-surface-raised px-4 text-body text-ink placeholder:text-muted"
      />
    </div>
  );
}

export default SearchField;
