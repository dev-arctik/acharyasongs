// apps/web/src/features/verse/VerseList.tsx
// Renders a song's verses beside their translations. The pairing itself comes from
// packages/core — this file only decides how the result looks.
//
// A verse whose translation is missing keeps its slot, visibly empty. Collapsing it would
// hide the fact that something is absent, and pairing positionally to fill it would attach
// the wrong English meaning to a verse of scripture, which a reader cannot detect.

import { pairSong, type Song } from "@acharyasongs/core";

import Divider from "../../components/containment/Divider";

interface Props {
  song: Pick<Song, "verses" | "translation" | "glossary" | "language">;
  showTranslation: boolean;
  showGlossary: boolean;
}

const LANG_TAG: Record<string, string> = {
  bengali: "bn",
  sanskrit: "sa",
  hindi: "hi",
  odia: "or",
};

function VerseList({ song, showTranslation, showGlossary }: Props) {
  const paired = pairSong(song);
  const lang = LANG_TAG[song.language];

  if (paired.rows.length === 0) {
    return <p className="text-muted">This song has no verse text in the source.</p>;
  }

  return (
    <div className="flex flex-col">
      {paired.wholeSongTranslation && showTranslation && (
        <p className="translation-text mb-6 rounded-md bg-surface-raised p-4 text-translation-ink">
          <span className="mb-1 block text-overline uppercase tracking-wide text-muted">
            Translation — whole song
          </span>
          {paired.wholeSongTranslation}
        </p>
      )}

      <ol className="flex list-none flex-col gap-8 p-0">
        {paired.rows.map((row, i) => (
          <li key={`${row.n}-${i}`} id={`verse-${row.n}`} className="scroll-mt-24">
            <div className="flex gap-3">
              <span aria-hidden="true" className="w-6 shrink-0 pt-1 text-caption text-muted">
                {row.verse.numbered ? (row.verse.ref ?? row.n) : ""}
              </span>
              <div className="min-w-0 flex-1">
                <p
                  lang={lang}
                  className="verse-text whitespace-pre-line font-verse text-verse-ink"
                >
                  {row.verse.text}
                </p>

                {showGlossary && row.glossary && (
                  <p className="mt-3 whitespace-pre-line text-caption text-muted">{row.glossary.text}</p>
                )}

                {showTranslation && !paired.wholeSongTranslation && (
                  row.translation ? (
                    <p className="translation-text mt-3 whitespace-pre-line text-translation-ink">
                      {row.translation.text}
                    </p>
                  ) : (
                    <p className="mt-3 text-caption italic text-muted">Translation not available</p>
                  )
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>

      {showTranslation && paired.orphanTranslations.length > 0 && (
        <>
          <Divider className="my-8" />
          <section>
            <h2 className="text-overline uppercase tracking-wide text-muted">
              Further translation
            </h2>
            {/* Two lines can share a number now that duplicates are kept, so the key adds the position, as the rows above do. */}
            {paired.orphanTranslations.map((t, i) => (
              <p key={`${t.n}-${i}`} className="translation-text mt-3 whitespace-pre-line text-translation-ink">
                {t.numbered && <span className="mr-2 text-caption text-muted">{t.n}</span>}
                {t.text}
              </p>
            ))}
          </section>
        </>
      )}
    </div>
  );
}

export default VerseList;
