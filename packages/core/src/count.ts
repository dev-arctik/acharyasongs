// packages/core/src/count.ts
// "1 recording", "2 recordings": one place for counted nouns, so no surface says "1 recordings" and the mobile app words counts the same way.

/** A number with its noun, pluralised with a plain "s". Every noun the apps count (recording, song, voice, singer, time, minute, second) takes one. */
export function countOf(n: number, noun: string): string {
  return `${n} ${noun}${n === 1 ? "" : "s"}`;
}
