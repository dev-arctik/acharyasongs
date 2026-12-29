// apps/web/src/components/containment/FlatZone.tsx
// Marks a subtree whose background differs from the page, so descendants skip elevation
// shadows automatically instead of every component author remembering to check.

import { createContext, useContext, type ReactNode } from "react";

const FlatContext = createContext(false);

export const useIsFlat = (): boolean => useContext(FlatContext);

function FlatZone({ children }: { children: ReactNode }) {
  return <FlatContext.Provider value={true}>{children}</FlatContext.Provider>;
}

export default FlatZone;
