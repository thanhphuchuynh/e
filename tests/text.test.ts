import { expect, test } from "vitest";
import { classifyInput, normalizeKey, normalizeText, wordKind, MAX_INPUT } from "@/lib/text";

test.each([
  ["resilient", "word"],
  ["account for", "word"],
  ["break a leg", "word"],
  ["take into account the cost", "sentence"],
  ["Online sales soared.", "sentence"],
  ["Dr. Smith arrived late yesterday.", "sentence"],
  ["The U.S. economy grew, e.g. in tech, etc. today.", "sentence"],
  ['He said "Stop." Then he left.', "text"],
  ["Sales rose. Costs fell.", "text"],
  ["Is it late? Yes.", "text"],
  ["Wait!", "sentence"],
])("classifyInput(%j) is %s", (input, kind) => expect(classifyInput(input)).toBe(kind));

test("normalizeKey", () => expect(normalizeKey("  Account For ")).toBe("account for"));
test("normalizeText", () => expect(normalizeText(" a \n\n b\t c ")).toBe("a b c"));
test("wordKind", () => {
  expect(wordKind("resilient")).toBe("word");
  expect(wordKind("account for")).toBe("phrase");
});
test("MAX_INPUT", () => expect(MAX_INPUT).toBe(3000));
