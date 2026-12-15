import { expect, test } from "vitest";
import { z } from "zod";
import { AIError, callAI, jsonSchemaFor } from "@/lib/ai";

const schema = z.object({ word: z.string(), vi: z.string() });

function fakeFetch(status: number, body: unknown, seen: { req?: Record<string, unknown> } = {}) {
  return (async (_url: string, init: RequestInit) => {
    seen.req = JSON.parse(String(init.body));
    return new Response(JSON.stringify(body), { status });
  }) as unknown as typeof fetch;
}
const ok = (content: string, finish = "stop", extra: Record<string, unknown> = {}) => ({
  choices: [{ finish_reason: finish, message: { content, ...extra } }],
  usage: { prompt_tokens: 10, completion_tokens: 5 },
});
const run = (f: typeof fetch) =>
  callAI({ action: "word", system: "SYS", user: "resilient", schema, maxTokens: 100, fetchFn: f });

test("sends the OpenRouter body the spec pins", async () => {
  const seen: { req?: Record<string, any> } = {};
  await run(fakeFetch(200, ok('{"word":"resilient","vi":"kiên cường"}'), seen));
  const r = seen.req!;
  expect(r.model).toBe("anthropic/claude-haiku-5.5");
  expect(r.reasoning).toEqual({ enabled: false });
  expect(r.response_format.type).toBe("json_schema");
  expect(r.response_format.json_schema.strict).toBe(true);
  expect(r.provider).toEqual({ require_parameters: true, sort: "throughput" });
  expect(r.max_tokens).toBe(100);
  expect(r.messages).toEqual([{ role: "system", content: "SYS" }, { role: "user", content: "resilient" }]);
});

test("valid answer is parsed", async () => {
  await expect(run(fakeFetch(200, ok('{"word":"resilient","vi":"kiên cường"}')))).resolves.toEqual({ word: "resilient", vi: "kiên cường" });
});

const reason = async (f: typeof fetch) => {
  try { await run(f); } catch (e) { expect(e).toBeInstanceOf(AIError); return (e as AIError).reason; }
  throw new Error("did not reject");
};

test("402 is no_credit, 500 is http", async () => {
  expect(await reason(fakeFetch(402, { error: { message: "x" } }))).toBe("no_credit");
  expect(await reason(fakeFetch(500, { error: { message: "x" } }))).toBe("http");
});
test("length is cut_off", async () => expect(await reason(fakeFetch(200, ok('{"word":', "length")))).toBe("cut_off"));
test("content_filter or refusal is declined", async () => {
  expect(await reason(fakeFetch(200, ok("", "content_filter")))).toBe("declined");
  expect(await reason(fakeFetch(200, ok("", "stop", { refusal: "no" })))).toBe("declined");
});
test("not JSON or off-schema is bad_answer", async () => {
  expect(await reason(fakeFetch(200, ok("hello")))).toBe("bad_answer");
  expect(await reason(fakeFetch(200, ok('{"word":1}')))).toBe("bad_answer");
});

test("jsonSchemaFor closes every object and requires every key", () => {
  const s = jsonSchemaFor(z.object({ a: z.string(), b: z.object({ c: z.string().nullable() }), d: z.array(z.object({ e: z.string() })) })) as any;
  const walk = (n: any) => {
    if (!n || typeof n !== "object") return;
    if (n.type === "object") {
      expect(n.additionalProperties).toBe(false);
      expect([...n.required].sort()).toEqual(Object.keys(n.properties).sort());
    }
    Object.values(n).forEach(walk);
  };
  walk(s);
  expect(s.properties.b.properties.c).toBeDefined();
});

test("401 says the key is missing or wrong", async () => {
  try { await run(fakeFetch(401, { error: { message: "No auth" } })); throw new Error("did not reject"); }
  catch (e) { expect((e as AIError).message).toMatch(/OPENROUTER_API_KEY/); }
});
