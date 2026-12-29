// packages/core/src/sameWords.test.ts
// Joining two spellings of one song, and keeping different songs apart. The lines are made up, because song texts are not ours to publish.

import { describe, expect, it } from "vitest";

import { matchByWords } from "./sameWords.js";

const recorded = "radha gopinatha shyama sundara vrndavana chandra\nnitai gauranga boli nache sankirtana majhe\nkripa koro prabhu dina hina jane";
const respelled = "rādhā gopīnātha śyāma sundara vṛndāvana candra\nnitāi gaurāṅga bali nāce saṅkīrtana mājhe\nkṛpā karo prabhu dīna hīna jane";
const other = "yamuna tira vana cari govinda murari madhava\ntulasi arati dipa jvale mandira dvare\nbhakata gana gaya ananda sagare";

describe("matchByWords", () => {
  it("joins two spellings of the same song and leaves a different one alone", () => {
    const found = matchByWords([{ slug: "book", text: respelled }, { slug: "else", text: other }], [{ slug: "rec", text: recorded }]);
    expect([...found]).toEqual([["book", "rec"]]);
  });

  it("takes the first of several matches, so the caller decides which is preferred", () => {
    expect(matchByWords([{ slug: "book", text: respelled }], [{ slug: "best", text: recorded }, { slug: "second", text: respelled }]).get("book")).toBe("best");
  });

  it("does not judge a text too short to tell", () => {
    expect(matchByWords([{ slug: "a", text: "hari bol" }], [{ slug: "b", text: "hari bol" }]).size).toBe(0);
  });
});
