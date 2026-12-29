// apps/web/src/components/containment/Shelf.tsx
// A titled row that scrolls sideways. Shelves are how a listening app offers a lot without
// making anyone scroll a wall of text.

import type { ReactNode } from "react";
import { Link } from "react-router";

interface Props {
  title: string;
  seeAllTo?: string;
  children: ReactNode;
}

function Shelf({ title, seeAllTo, children }: Props) {
  return (
    <section className="mt-8">
      <div className="mb-3 flex items-baseline justify-between gap-3 px-4">
        <h2 className="text-h1 text-ink">{title}</h2>
        {seeAllTo && (
          <Link to={seeAllTo} className="shrink-0 text-caption font-semibold text-muted hover:text-ink">
            Show all
          </Link>
        )}
      </div>
      <div className="flex gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {children}
      </div>
    </section>
  );
}

export default Shelf;
