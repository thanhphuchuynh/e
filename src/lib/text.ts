export const MAX_INPUT = 3000;

// A dot after one of these does not end a sentence (spec 8.1).
const ABBREVIATIONS = new Set([
  "mr", "mrs", "ms", "dr", "prof", "st", "vs", "etc", "e.g", "i.e", "u.s", "u.k", "a.m", "p.m", "no",
]);

export function normalizeKey(s: string): string {
  return s.trim().toLowerCase();
}

export function normalizeText(s: string): string {
  return s.trim().replace(/\s+/g, " ");
}

export function wordKind(text: string): "word" | "phrase" {
  return normalizeText(text).includes(" ") ? "phrase" : "word";
}

function isAbbreviationDot(before: string): boolean {
  const token = before.split(/\s/).pop()!.replace(/^["'(\[]+/, "").toLowerCase();
  return token.length === 1 || ABBREVIATIONS.has(token);
}

// True when an end mark (. ! ?), plus optional closing quotes/brackets, is followed by more text.
function endsSentenceThenContinues(s: string): boolean {
  const re = /[.!?]["'”’)\]]*\s+\S/g;
  for (let m = re.exec(s); m; m = re.exec(s)) {
    if (s[m.index] === "." && isAbbreviationDot(s.slice(0, m.index))) continue;
    return true;
  }
  return false;
}

export function classifyInput(input: string): "word" | "sentence" | "text" {
  const s = normalizeText(input);
  if (s.split(" ").length <= 4 && !/[.!?]/.test(s)) return "word";
  return endsSentenceThenContinues(s) ? "text" : "sentence";
}
