// packages/core/src/tiles.test.ts
// The card for a ready-made list, which has no picture of its own.

import { describe, expect, it } from "vitest";

import { collectionTile } from "./tiles.js";

describe("collectionTile", () => {
  it("leads to the list and wears its first song's picture", () => {
    const tile = collectionTile({ id: "temple-songs", name: "Temple songs", about: "", sections: [{ title: "", songs: [{ slug: "samsara" }, { slug: "guru" }] }] });
    expect(tile).toMatchObject({ to: "/collections/temple-songs", id: "samsara", title: "Temple songs", subtitle: "2 in all" });
  });
});
