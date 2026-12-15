import { expect, test } from "vitest";
import { practiceKey } from "@/lib/practice-keys";

test("space shows the answer", () => expect(practiceKey(" ", false, false)).toBe("show"));
test("1 2 3 grade a shown card", () => {
  expect(["1", "2", "3"].map((k) => practiceKey(k, false, true))).toEqual(["forgot", "hard", "easy"]);
});
test("keys typed in a text field do nothing", () => {
  for (const k of [" ", "1", "2", "3"]) expect(practiceKey(k, true, true)).toBeNull();
  expect(practiceKey(" ", true, false)).toBeNull();
});
test("a grade before the answer is shown does nothing", () => expect(practiceKey("1", false, false)).toBeNull());
test("keys with Ctrl, Cmd or Alt are left to the browser", () => {
  expect(practiceKey("3", false, true, true)).toBeNull();
  expect(practiceKey(" ", false, false, true)).toBeNull();
});
