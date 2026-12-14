// One real OpenRouter call. Needs OPENROUTER_API_KEY in .env.local.
// Run: npm run ai:smoke              (tiny two-field schema)
//      npm run ai:smoke -- word <w>  (the real word lookup prompt)
import { z } from "zod";
import { callAI } from "../src/lib/ai";

process.loadEnvFile?.(".env.local");
const [mode, ...rest] = process.argv.slice(2);
const started = Date.now();

let result: unknown;
if (mode === "word") {
  const { askWord } = await import("../src/lib/word");
  result = await askWord(rest.join(" ") || "resilient");
} else {
  result = await callAI({
    action: "word", maxTokens: 300,
    system: "Give the word and its Vietnamese meaning.",
    user: "resilient",
    schema: z.object({ word: z.string(), vi: z.string() }),
  });
}
console.log(JSON.stringify(result, null, 2));
console.log(`seconds: ${((Date.now() - started) / 1000).toFixed(1)}`);
