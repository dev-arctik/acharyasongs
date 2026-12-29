// packages/core/src/credits.test.ts
// The portrait credits a licence depends on: author, licence, and that the picture was changed.

import { describe, expect, it } from "vitest";

import { portraitCreditLine, portraitCredits, type CreditText } from "./credits.js";
import { performer } from "./test-fixtures.js";
import type { Composer, ImageCredit } from "./types.js";

const credit: ImageCredit = { author: "A. Photographer", license: "CC BY-SA 3.0", licenseUrl: "https://l", sourceUrl: "https://s", modified: true };
const plain = (parts: CreditText[]) => parts.map((p) => (typeof p === "string" ? p : p.text)).join("");

describe("portraitCreditLine", () => {
  it("names the author and the licence, and says the picture was changed", () => {
    expect(plain(portraitCreditLine(credit))).toBe("photograph by A. Photographer, licensed CC BY-SA 3.0, cropped and resized.");
  });
  it("reads naturally for the public domain and a drawing", () => {
    expect(plain(portraitCreditLine({ ...credit, license: "Public domain", medium: "illustration", modified: false }))).toBe("illustration by A. Photographer, in the public domain.");
  });
  it("never calls a picture licensed when it is only credited", () => {
    expect(plain(portraitCreditLine({ ...credit, license: "Used with attribution", status: "attributed" }))).toBe("photograph by A. Photographer, cropped and resized. Used with thanks, not under an explicit licence.");
  });
});

describe("portraitCredits", () => {
  it("lists only people whose picture has a credit, each leading to their own page", () => {
    const composers = [{ id: "c", name: "C", songCount: 1, photoCredit: credit }] as Composer[];
    const list = portraitCredits([performer({ id: "p", photoCredit: credit }), performer({ id: "none" })], composers);
    expect(list.map((x) => x.to)).toEqual(["/performers/p", "/composers/c"]);
  });
});
