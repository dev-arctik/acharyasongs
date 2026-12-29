// apps/web/src/components/containment/Grid.tsx
// A responsive tile grid. Columns are driven by available width rather than breakpoints, so a
// grid inside the desktop rail's narrower column still fills sensibly.

import type { ReactNode } from "react";

function Grid({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-3 px-4">
      {children}
    </div>
  );
}

export default Grid;
