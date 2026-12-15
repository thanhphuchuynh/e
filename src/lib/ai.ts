import { z } from "zod";

// The one place to change which model does what (spec section 7).
export const MODELS = {
  word: "anthropic/claude-haiku-5.5",
  card: "anthropic/claude-haiku-5.5",
  analyze: "anthropic/claude-haiku-5.5",
  better: "anthropic/claude-haiku-5.5",
  translate: "anthropic/claude-haiku-5.5",
} as const;
export type Action = keyof typeof MODELS;

type Reason = "no_credit" | "http" | "declined" | "cut_off" | "bad_answer";
const MESSAGES: Record<Reason, string> = {
  no_credit: "AI credit is used up. Top up OpenRouter.",
  declined: "The AI declined this request.",
  cut_off: "The AI answer did not arrive in one piece. Try again.",
  bad_answer: "The AI answer did not arrive in one piece. Try again.",
  http: "The AI answer did not arrive in one piece. Try again.",
};

export class AIError extends Error {
  constructor(public reason: Reason, message = MESSAGES[reason]) { super(message); }
}

// Strict json_schema needs every object closed with all keys required.
export function jsonSchemaFor(schema: z.ZodType): object {
  const s = z.toJSONSchema(schema, { target: "draft-7" }) as Record<string, unknown>;
  delete s.$schema;
  const close = (n: unknown): void => {
    if (!n || typeof n !== "object") return;
    const o = n as Record<string, unknown>;
    if (o.type === "object" && o.properties) {
      o.additionalProperties = false;
      o.required = Object.keys(o.properties as object);
    }
    Object.values(o).forEach(close);
  };
  close(s);
  return s;
}

const URL = "https://openrouter.ai/api/v1/chat/completions";

export async function callAI<T>(args: {
  action: Action; system: string; user: string; schema: z.ZodType<T>; maxTokens: number; fetchFn?: typeof fetch;
}): Promise<T> {
  const { action, system, user, schema, maxTokens, fetchFn = fetch } = args;
  const model = MODELS[action];
  const started = Date.now();
  const res = await fetchFn(URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model, max_tokens: maxTokens,
      messages: [{ role: "system", content: system }, { role: "user", content: user }],
      reasoning: { enabled: false },
      response_format: { type: "json_schema", json_schema: { name: action, strict: true, schema: jsonSchemaFor(schema) } },
      provider: { require_parameters: true, sort: "throughput" }, // fastest provider first
    }),
  });
  if (res.status === 402) throw new AIError("no_credit");
  if (res.status === 401) throw new AIError("http", "The AI key is missing or wrong. Check OPENROUTER_API_KEY.");
  if (!res.ok) throw new AIError("http", `${MESSAGES.http} (HTTP ${res.status})`);

  const data = await res.json();
  const choice = data.choices?.[0];
  console.log(JSON.stringify({
    ai: action, model, ms: Date.now() - started, in: data.usage?.prompt_tokens, out: data.usage?.completion_tokens,
  }));
  if (!choice) throw new AIError("bad_answer");
  if (choice.finish_reason === "content_filter" || choice.message?.refusal) throw new AIError("declined");
  if (choice.finish_reason === "length") throw new AIError("cut_off");

  let parsed: unknown;
  try { parsed = JSON.parse(choice.message?.content ?? ""); } catch { throw new AIError("bad_answer"); }
  const checked = schema.safeParse(parsed);
  if (!checked.success) throw new AIError("bad_answer");
  return checked.data;
}
