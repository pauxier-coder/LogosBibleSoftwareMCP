import { describe, it, expect } from "vitest";
import { parseAnchorTextRange, sortIntoReadingOrder } from "../src/services/sqlite-reader.js";
import type { HighlightIndexEntry } from "../src/types.js";

const entry = (offset: number | null, created: string | null): HighlightIndexEntry => ({
  offset,
  length: offset === null ? null : 10,
  styleName: "Highlight",
  created,
  anchorReference: null,
});

describe("parseAnchorTextRange", () => {
  it("reads a text range anchor", () => {
    expect(
      parseAnchorTextRange(
        '[{"textRange":{"resourceId":"LLS:DISCPLNGRACE","version":"2011-08-09T20:10:13Z","offset":197354,"length":489}}]'
      )
    ).toEqual({ offset: 197354, length: 489 });
  });

  it("returns null for a reference-only anchor", () => {
    expect(parseAnchorTextRange('[{"reference":{"raw":"bible+esv.72.2.6-72.2.7"}}]')).toBeNull();
  });

  it("returns null for missing or malformed JSON", () => {
    expect(parseAnchorTextRange(null)).toBeNull();
    expect(parseAnchorTextRange("not json")).toBeNull();
    expect(parseAnchorTextRange("{}")).toBeNull();
  });
});

describe("sortIntoReadingOrder", () => {
  it("orders by offset, not by when the highlight was made", () => {
    const sorted = sortIntoReadingOrder([entry(300, "2026-01-01"), entry(100, "2026-03-01")]);
    expect(sorted.map((e) => e.offset)).toEqual([100, 300]);
  });

  it("puts reference-only anchors last, by date", () => {
    const sorted = sortIntoReadingOrder([
      entry(null, "2026-02-01"),
      entry(null, "2026-01-01"),
      entry(500, "2026-03-01"),
    ]);
    expect(sorted.map((e) => [e.offset, e.created])).toEqual([
      [500, "2026-03-01"],
      [null, "2026-01-01"],
      [null, "2026-02-01"],
    ]);
  });
});
