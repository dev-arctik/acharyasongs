// packages/client/src/data/useAsync.ts
// Turns a cached corpus promise into the four-state union every surface must handle.
// The union makes a blank screen unrepresentable: there is no state without a rendering.

import { useEffect, useState } from "react";

export type Async<T> =
  | { status: "loading" }
  | { status: "empty" }
  | { status: "error"; error: Error }
  | { status: "ready"; data: T };

export function useAsync<T>(factory: () => Promise<T>, deps: readonly unknown[], isEmpty?: (v: T) => boolean): Async<T> {
  const [state, setState] = useState<Async<T>>({ status: "loading" });

  useEffect(() => {
    let live = true;
    setState({ status: "loading" });
    factory().then(
      (data) => {
        if (!live) return;
        setState(isEmpty?.(data) ? { status: "empty" } : { status: "ready", data });
      },
      (error: unknown) => {
        if (!live) return;
        setState({ status: "error", error: error instanceof Error ? error : new Error(String(error)) });
      },
    );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return state;
}
