// packages/core/src/recordings.test.ts

import { describe, expect, it } from "vitest";

import { recordingLabels } from "./recordings.js";
import type { Recording } from "./types.js";

const rec = (id: string, performerId: string, performerName: string): Recording => ({
  id, performerId, performerName, url: "x", source: "idt", durationSec: null,
});

describe("recordingLabels", () => {
  it("leaves a performer who appears once unlabelled", () => {
    const labels = recordingLabels([rec("a", "p1", "Radhanath Swami"), rec("b", "p2", "Agnidev Prabhu")]);
    expect(labels.get("a")).toBe("Radhanath Swami");
    expect(labels.get("b")).toBe("Agnidev Prabhu");
  });

  it("numbers a performer who appears twice on the same song", () => {
    const labels = recordingLabels([
      rec("a", "p1", "Lokanatha Swami"),
      rec("b", "p2", "Agnidev Prabhu"),
      rec("c", "p1", "Lokanatha Swami"),
    ]);
    expect(labels.get("a")).toBe("Lokanatha Swami · recording 1");
    expect(labels.get("c")).toBe("Lokanatha Swami · recording 2");
    expect(labels.get("b")).toBe("Agnidev Prabhu");
  });

  it("returns a label for every recording", () => {
    const list = [rec("a", "p1", "X"), rec("b", "p1", "X"), rec("c", "p2", "Y")];
    expect(recordingLabels(list).size).toBe(3);
  });
});
