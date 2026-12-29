// packages/client/src/player/transport.ts
// Formatting shared by the mini bar and the full player, so a duration never renders two ways.

import { countOf } from "@acharyasongs/core";

export function clock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Screen readers should hear "3 minutes 20 seconds", not "3:20". */
export function spoken(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rest = s % 60;
  return `${countOf(m, "minute")} ${countOf(rest, "second")}`;
}
