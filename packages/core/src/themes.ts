// packages/core/src/themes.ts
// Derives a visual theme from what a song is actually about.
//
// The corpus carries no artwork. Painted per-song covers are being added in batches (packages/corpus/covers).
// Until a song has one, instead of decorating arbitrarily, each song is read for its dominant imagery and mapped to one of a small set of themes, each of which has a piece of artwork.
// A song about dawn gets dawn; a song of separation gets separation. The picture is then a property of the text rather than a decoration laid on top of it.
//
// Matching runs over folded text so the transliteration's diacritics do not matter, and over
// both the verses and the translation, because a song's imagery is often clearer in the English.

import { fold } from "./diacritics.js";

export type SongTheme =
  | "dawn" | "night" | "river" | "grove" | "lotus" | "kirtan"
  | "separation" | "surrender" | "guru" | "rain" | "lamp" | "pastoral"
  | "nectar" | "samsara" | "dance" | "default";

/**
 * Terms are already folded — "kṛṣṇa" is matched as "krsna". Sanskrit and Bengali terms sit
 * beside their English counterparts because a song may carry its imagery in either half.
 *
 * Deliberately excluded: the names of Radha and Krishna themselves, and words like "bhakti" or
 * "prema". They appear in nearly every song, so they carry no distinguishing signal — including
 * them would collapse the whole corpus onto one theme.
 */
const VOCAB: Record<Exclude<SongTheme, "default">, string[]> = {
  dawn: ["aruna", "arunodaya", "udilo", "prabhata", "usa", "dawn", "morning", "sunrise", "daybreak", "rises in the east"],
  night: ["candra", "nisa", "ratri", "rajani", "moon", "moonlight", "night", "stars", "starlight"],
  river: ["yamuna", "jamuna", "ganga", "kalindi", "river", "riverbank", "bathing", "waves", "stream"],
  grove: ["vrndavana", "brndabana", "kunja", "nikunja", "vana", "forest", "grove", "bower", "woods", "creeper"],
  lotus: ["kamala", "padma", "lotus", "garland", "flower", "puspa", "malati", "blossom"],
  kirtan: ["kirtana", "sankirtana", "harinama", "nama", "chant", "chanting", "holy name", "mrdanga", "karatala", "cymbal", "drum", "sing the name"],
  separation: ["viraha", "virahe", "separation", "longing", "weeping", "kandiya", "tears", "lament", "cry", "yearning"],
  surrender: ["sarana", "saranagati", "surrender", "shelter", "refuge", "prapanna", "at your feet", "i have no other"],
  guru: ["gurudeva", "guru", "spiritual master", "sri guru", "preceptor"],
  rain: ["megha", "varsa", "jaladhara", "cloud", "clouds", "rain", "monsoon", "thunder", "lightning"],
  lamp: ["dipa", "arati", "aroti", "lamp", "flame", "ghee", "wick", "camphor", "incense"],
  pastoral: ["gopa", "gopala", "dhenu", "cow", "cows", "cowherd", "flute", "venu", "murali", "calves", "pasture"],
  // The two below were added after measuring what the untyped songs were actually about: a
  // quarter of the corpus was falling through to "default", and these were the clusters in it.
  // A childhood theme was tried too and dropped — once "pastimes" and "lila" were removed as
  // too generic, what remained was six songs, below the point where a theme earns its own art.
  // Dancing is its own image, not a variety of chanting: these songs are about the body moving,
  // and they were being swallowed by kirtan. "nac re" is the bare Bengali imperative — "dance!" —
  // and carries whole refrains on its own, so it has to be listed beside the inflected forms.
  dance: ["nace", "naci", "nacite", "naco", "nac re", "nacaya", "nrtya", "nritya", "natana", "dance", "dances", "dancing", "danced"],
  nectar: ["nectar", "amrta", "amrita", "ambrosia", "honey", "madhurya", "sweetness", "blissful", "ecstatic", "ecstasy"],
  samsara: ["material existence", "material world", "birth and death", "repeated birth", "samsara", "bondage", "womb", "illusion", "ocean of", "sea of", "sindhu", "cross over", "ferry", "drowning"],
};

/** A verse mentioning an image is stronger evidence than a translation that explains it. */
const VERSE_WEIGHT = 2;
const TRANSLATION_WEIGHT = 1;

/** Below this, nothing is dominant enough to claim — better a neutral theme than a wrong one. */
const MIN_SCORE = 3;

function score(text: string, terms: readonly string[]): number {
  let n = 0;
  for (const term of terms) {
    let from = 0;
    for (;;) {
      const at = text.indexOf(term, from);
      if (at === -1) break;
      n++;
      from = at + term.length;
    }
  }
  return n;
}

export interface ThemeResult {
  theme: SongTheme;
  /** Kept so the extract report can show how confident the corpus-wide assignment is. */
  score: number;
}

export function detectTheme(verses: string, translation: string): ThemeResult {
  const v = fold(verses);
  const t = fold(translation);

  let best: SongTheme = "default";
  let bestScore = 0;

  for (const [theme, terms] of Object.entries(VOCAB) as [Exclude<SongTheme, "default">, string[]][]) {
    const s = score(v, terms) * VERSE_WEIGHT + score(t, terms) * TRANSLATION_WEIGHT;
    // Ties resolve to whichever theme was declared first, which keeps the result stable across
    // runs rather than depending on object key order at some later date.
    if (s > bestScore) {
      bestScore = s;
      best = theme;
    }
  }

  return bestScore >= MIN_SCORE ? { theme: best, score: bestScore } : { theme: "default", score: bestScore };
}

export const ALL_THEMES: SongTheme[] = [...(Object.keys(VOCAB) as SongTheme[]), "default"];
