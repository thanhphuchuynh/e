import { describe, expect, it } from "vitest";
import { suggest } from "@/lib/suggest";

const words = ["resilience", "resilient", "resist", "account", "account for", "Resign"];

describe("suggest", () => {
  it("puts kept matches before word-list matches", () => {
    expect(suggest("resi", ["resist"], words)).toEqual(["resist", "resilience", "resilient", "Resign"]);
  });
  it("ignores case and outer spaces", () => {
    expect(suggest("  RESIL ", [], words)).toEqual(["resilience", "resilient"]);
  });
  it("does not repeat a word found in both lists, whatever its case", () => {
    expect(suggest("resig", ["resign"], words)).toEqual(["resign"]);
  });
  it("returns at most limit", () => {
    expect(suggest("res", [], words, 2)).toHaveLength(2);
  });
  it("gives nothing for an empty or one-character prefix", () => {
    expect(suggest("", ["a"], words)).toEqual([]);
    expect(suggest(" r ", ["r"], words)).toEqual([]);
  });
  it("matches phrases when the prefix has a space", () => {
    expect(suggest("account f", [], words)).toEqual(["account for"]);
  });
});
