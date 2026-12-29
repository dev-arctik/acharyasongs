// packages/core/src/credits.ts
// Where everything in the apps came from, as text both apps show word for word.
// Partly a licence obligation: photographs under CC BY-SA need the photographer, the licence and a note that the picture was changed, and the licence allows that on a linked page. Partly honesty: almost nothing here is ours.

import type { Composer, ImageCredit, Performer } from "./types.js";

/** Plain text, or text that leads somewhere. */
export type CreditText = string | { text: string; url: string };

export interface CreditSection {
  title: string;
  paragraphs: CreditText[][];
}

export const CREDITS_INTRO =
  "Almost none of this is ours. The songs belong to the tradition, the recordings to the devotees who sang them, and the archive to the people who kept it.";

export const CREDIT_SECTIONS: readonly CreditSection[] = [
  {
    title: "The songs",
    paragraphs: [[
      "AcharyaSongs is inspired by ",
      { text: "Vaishnava Songs", url: "https://vsnectar.web.app" },
      ", and the texts, transliterations and translations come from its collection. The original lyrics of Bhaktivinoda Thakura, Narottama Dasa Thakura and the other acaryas are long in the public domain. The English translations are a separate matter and remain with their translators.",
    ]],
  },
  {
    title: "The recordings",
    paragraphs: [[
      "Every recording is hosted elsewhere and played from its original source: most from the ",
      { text: "ISKCON Desire Tree", url: "https://audio.iskcondesiretree.com" },
      " audio archive, the rest from the collection's own storage. Nothing is copied or re-hosted here. The performances belong to the devotees who sang them.",
    ]],
  },
  {
    title: "The artwork",
    paragraphs: [
      ["Each song that can be played has a cover made for it with an image generator, from a reading of its own verses and translation. The Lord and His associates are shown; the acaryas are not. Songs without a recording show one of sixteen generated pictures that matches what they are about."],
      ["Singers and acaryas without a picture that may be used are shown by their initials. A made-up portrait under someone's name would be a picture of them that is not them."],
    ],
  },
];

export const PORTRAITS_INTRO =
  "Every likeness here is a real image of the person; none are generated. Some come from Wikimedia Commons under licences that permit reuse. Others are credited to their source and used with thanks rather than under an explicit licence. Those are marked, and any of them will come down on request from the photographer or the person pictured.";

export interface PortraitCredit {
  id: string;
  name: string;
  to: string;
  credit: ImageCredit;
}

/** Singers and acaryas together: someone looking for a picture's credit does not care which list it came from. */
export function portraitCredits(performers: readonly Performer[], composers: readonly Composer[]): PortraitCredit[] {
  const credited = (people: readonly (Performer | Composer)[], path: string) =>
    people.flatMap((p) => (p.photoCredit ? [{ id: p.id, name: p.name, to: `${path}/${p.id}`, credit: p.photoCredit }] : []));
  return [...credited(performers, "/performers"), ...credited(composers, "/composers")];
}

/** The sentence after the person's name. */
export function portraitCreditLine({ author, license, licenseUrl, sourceUrl, medium, modified, status }: ImageCredit): CreditText[] {
  const by: CreditText[] = [`${medium === "illustration" ? "illustration" : "photograph"} by `, { text: author, url: sourceUrl }];
  const changed = modified ? ", cropped and resized" : "";
  // Naming a licence here would claim one that was never given.
  if (status === "attributed") return [...by, `${changed}. Used with thanks, not under an explicit licence.`];
  const free = license === "Public domain";
  // A licence such as "CC BY-SA 3.0" is a name and keeps its capitals; "public domain" is a description.
  return [...by, free ? ", in the " : ", licensed ", { text: free ? "public domain" : license, url: licenseUrl }, `${changed}.`];
}
