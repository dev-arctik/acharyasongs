// apps/web/src/components/actions/IconButton.tsx
// An icon-only control. The label is required, not optional — a screen reader otherwise
// announces only "button", and the glyph carries all the meaning.

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> {
  label: string;
  children: ReactNode;
  tone?: "default" | "accent";
}

const IconButton = forwardRef<HTMLButtonElement, Props>(function IconButton(
  { label, children, tone = "default", className = "", ...rest },
  ref,
) {
  const toneClass = tone === "accent" ? "text-accent" : "text-ink";
  return (
    <button
      ref={ref}
      {...rest}
      aria-label={label}
      title={label}
      className={`inline-flex size-11 shrink-0 items-center justify-center rounded-pill transition-colors hover:bg-surface-hover disabled:opacity-60 disabled:pointer-events-none ${toneClass} ${className}`}
    >
      <span aria-hidden="true" className="contents">
        {children}
      </span>
    </button>
  );
});

export default IconButton;
