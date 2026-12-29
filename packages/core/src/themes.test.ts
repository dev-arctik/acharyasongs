// packages/core/src/themes.test.ts

import { describe, expect, it } from "vitest";

import { detectTheme } from "./themes.js";

describe("detectTheme", () => {
  it("reads dawn from a song that opens at sunrise", () => {
    const v = "udilo aruṇa pūraba bhāge\ndwija-maṇi gorā amani jāge";
    const t = "Sunrise in the east, and Gaura wakes. The dawn light of morning spreads.";
    expect(detectTheme(v, t).theme).toBe("dawn");
  });

  it("reads the river from a song set on the Yamuna", () => {
    const v = "kālindīra kūle keli-kadambera vana";
    const t = "On the bank of the Yamuna river, in a forest by the water, the waves of the river.";
    expect(detectTheme(v, t).theme).toBe("river");
  });

  it("reads surrender from Saranagati's vocabulary", () => {
    const v = "śaraṇāgati bhakti-anukūla\nsaraṇa loinu";
    const t = "I take shelter at your feet. I surrender. I have no other refuge than this shelter.";
    expect(detectTheme(v, t).theme).toBe("surrender");
  });

  it("matches folded text, so diacritics never decide the outcome", () => {
    const withMarks = detectTheme("kīrtana kīrtana harināma", "chanting the holy name, mrdanga and cymbal");
    const without = detectTheme("kirtana kirtana harinama", "chanting the holy name, mrdanga and cymbal");
    expect(withMarks.theme).toBe("kirtan");
    expect(withMarks.theme).toBe(without.theme);
  });

  it("falls back to default rather than guessing from one weak mention", () => {
    expect(detectTheme("a single mention of the moon", "nothing else of note here at all").theme).toBe("default");
  });

  it("weights the verse above the translation", () => {
    // Equal raw counts, but the verse carries double, so the verse's theme wins.
    const r = detectTheme("dipa dipa arati", "cloud cloud rain");
    expect(r.theme).toBe("lamp");
  });

  it("returns default for an empty song without throwing", () => {
    expect(detectTheme("", "")).toEqual({ theme: "default", score: 0 });
  });
});

describe("the themes added from the untyped bucket", () => {
  it("reads the ocean of material existence as samsara, not as river", () => {
    const { theme } = detectTheme(
      "anadi karama phale",
      "The singer is drowning in the ocean of material existence, an ocean of nescience, and begs for deliverance.",
    );
    expect(theme).toBe("samsara");
  });

  it("reads sweetness as nectar", () => {
    const { theme } = detectTheme(
      "amrta madhurya",
      "The singer finds nectar at those feet, nectarian honey, a sweetness that does not end.",
    );
    expect(theme).toBe("nectar");
  });
});

describe("dance", () => {
  it("reads a refrain of nac re as dance even though the song also chants a name", () => {
    const { theme } = detectTheme(
      "'doyāl nitāi caitanya' bole' nāc re āmār man\nnāc re āmār man, nāc re āmāra man",
      "The singer calls on Nitai and tells the mind to dance. Dance, he repeats, dance, with the name on your lips.",
    );
    expect(theme).toBe("dance");
  });

  it("still prefers kirtan when a song is about chanting and only mentions dancing once", () => {
    const { theme } = detectTheme(
      "harinama sankirtana",
      "Chant the holy name, always chant the holy name in kirtana; the sankirtana of the holy name, and sometimes dance.",
    );
    expect(theme).toBe("kirtan");
  });
});
