// apps/web/src/components/containment/Card.tsx
// A raised surface. Inside a FlatZone it drops its shadow, because elevation only reads
// against the background the shadow was designed for.

import type { HTMLAttributes, ReactNode } from "react";

import { useIsFlat } from "./FlatZone";

interface Props extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

function Card({ children, className = "", ...rest }: Props) {
  const flat = useIsFlat();
  const elevation = flat ? "border-border" : "border-border shadow-raised";
  return (
    <div {...rest} className={`rounded-lg border bg-surface-raised ${elevation} ${className}`}>
      {children}
    </div>
  );
}

export default Card;
