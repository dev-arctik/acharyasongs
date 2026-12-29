// apps/web/src/components/actions/Button.tsx
// The one button. A different look is a variant prop here, never a second component.

import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost";
type Size = "md" | "sm";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
}

const VARIANTS: Record<Variant, string> = {
  primary: "bg-accent text-on-accent hover:bg-accent-hover border-transparent",
  secondary: "bg-surface-raised text-ink border-border hover:border-border-strong",
  ghost: "bg-transparent text-ink border-transparent hover:bg-surface-hover",
};

const SIZES: Record<Size, string> = {
  // 44px minimum touch target, per WCAG 2.5.5.
  md: "min-h-11 px-5 text-body",
  sm: "min-h-11 px-3 text-caption",
};

function Button({ variant = "secondary", size = "md", className = "", children, ...rest }: Props) {
  return (
    <button
      {...rest}
      className={`inline-flex items-center justify-center gap-2 rounded-pill border font-medium transition-colors disabled:opacity-60 disabled:pointer-events-none ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
    >
      {children}
    </button>
  );
}

export default Button;
