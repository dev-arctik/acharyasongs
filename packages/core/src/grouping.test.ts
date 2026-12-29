// packages/core/src/grouping.test.ts
// Browse-order rules: books in source order, standalone last, collective credits below people.

import { describe, expect, it } from "vitest";

import { groupByBook, groupByInitial, searchPerformers, sortComposers, sortPerformers, stripLeadingNumber } from "./grouping.js";
import { performer, songSummary } from "./test-fixtures.js";
import type { Book, Composer, Performer, SongSummary } from "./types.js";

const s = (slug: string, title: string, bookName: string | null): SongSummary =>
  songSummary({ slug, title, bookName });

describe("groupByBook", () => {
  it("orders books as the source does and puts standalone songs last", () => {
    const books = [{ id: "gitavali", name: "Gitavali" }, { id: "saranagati", name: "Saranagati" }] as Book[];
    const groups = groupByBook(
      [s("a", "A", "Saranagati"), s("b", "B", null), s("c", "C", "Gitavali")],
      books,
    );
    expect(groups.map((g) => g.label)).toEqual(["Gitavali", "Saranagati", "Standalone songs"]);
  });
});

describe("groupByInitial", () => {
  it("files a diacritic title under its folded letter", () => {
    const groups = groupByInitial([s("x", "Śrī Guru Caraṇa", null)]);
    expect(groups[0]!.key).toBe("S");
  });

  it("ignores the songbook's positional number in the title", () => {
    const groups = groupByInitial([s("y", "14. Gauragga Bihara", null)]);
    expect(groups[0]!.key).toBe("G");
  });

  it("ignores that number when sorting within a letter too", () => {
    const groups = groupByInitial([s("x", "2. Āra Keno", null), s("y", "Abhiṣeke", null), s("z", "10. Aṅga Upaṅga", null)]);
    expect(groups[0]!.items.map((i) => i.slug)).toEqual(["y", "z", "x"]);
  });
});

describe("sortPerformers", () => {
  it("puts collective credits below individuals however many recordings they have", () => {
    const performers: Performer[] = [
      performer({ id: "vaishnavas", name: "Vaishnavas", recordingCount: 70, isGroup: true }),
      performer({ id: "agnidev", name: "Agnidev Prabhu", recordingCount: 29 }),
    ];
    expect(sortPerformers(performers).map((p) => p.id)).toEqual(["agnidev", "vaishnavas"]);
  });
});

describe("stripLeadingNumber", () => {
  it("removes a songbook position prefix", () => {
    expect(stripLeadingNumber("3. Bhajane Utsāha")).toBe("Bhajane Utsāha");
  });
  it("leaves a title that merely starts with a word alone", () => {
    expect(stripLeadingNumber("Doyal Nitai")).toBe("Doyal Nitai");
  });
});

describe("sortComposers", () => {
  it("puts the most represented acarya first and breaks ties by name", () => {
    const composers = [
      { id: "locana", name: "Locana Dasa Thakura", songCount: 7 },
      { id: "bhaktivinoda", name: "Bhaktivinoda Thakura", songCount: 77 },
      { id: "vasudeva", name: "Vasudeva Ghosha", songCount: 6 },
      { id: "sankara", name: "Adi Sankaracarya", songCount: 6 },
    ] as Composer[];
    expect(sortComposers(composers).map((c) => c.id)).toEqual([
      "bhaktivinoda",
      "locana",
      "sankara",
      "vasudeva",
    ]);
  });
});

describe("searchPerformers (B21)", () => {
  const all = [
    performer({ id: "a", name: "HG Krsna Kirtan Prabhu", recordingCount: 5 }),
    performer({ id: "b", name: "HG Govinda Krsna Prabhu", recordingCount: 9 }),
    performer({ id: "c", name: "HH Radhanath Swami", recordingCount: 50 }),
  ];

  it("finds the same singers with or without diacritics", () => {
    const plain = searchPerformers(all, "krsna").map((p) => p.id);
    expect(plain).toEqual(["b", "a"]);
    expect(searchPerformers(all, "kṛṣṇa").map((p) => p.id)).toEqual(plain);
  });

  it("matches a diacritic name from a plain query", () => {
    expect(searchPerformers([performer({ id: "d", name: "Śrīla Prabhupāda" })], "srila").map((p) => p.id)).toEqual(["d"]);
  });

  it("returns nothing for a blank query and respects the limit", () => {
    expect(searchPerformers(all, "  ")).toEqual([]);
    expect(searchPerformers(all, "h", 1)).toHaveLength(1);
  });
});
