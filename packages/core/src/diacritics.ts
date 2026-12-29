// packages/core/src/diacritics.ts
// Diacritic folding for search. Nobody types "kṛṣṇa" — they type "krsna".
// This must be applied to BOTH the search index and the query, or search silently misses almost everything.

const COMBINING_MARKS = /[̀-ͯ]/g;

/**
 * Strips IAST diacritics so a query of "sri krsna" matches "śrī kṛṣṇa".
 * NFD splits each accented character into a base letter plus combining marks, which we then drop.
 */
export function fold(input: string): string {
  return input.normalize("NFD").replace(COMBINING_MARKS, "").toLowerCase();
}
