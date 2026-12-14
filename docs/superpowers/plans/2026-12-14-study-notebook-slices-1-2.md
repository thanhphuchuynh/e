# English Study Notebook, Slices 1 and 2: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A hosted, sign-in-only web app where the owner types a word, gets a two-language dictionary page from the AI, stars it, and practices starred words as scheduled flashcards.

**Architecture:** One Next.js (App Router, TypeScript) project at the repo root, deployed to Vercel. Server route handlers own every database and AI call; pages are server components that read the database directly, with small client components for input, star, note, audio and flashcards. The AI is reached through OpenRouter with plain `fetch` from one module, `src/lib/ai.ts`, with one action-to-model map.

**Tech Stack:** Next.js (current stable from `create-next-app`), TypeScript, Ant Design 5 with `@ant-design/nextjs-registry`, Auth.js (`next-auth` v5) with Google, Postgres on Neon via `@neondatabase/serverless`, `zod` v4 (schema for both the AI answer format and runtime checks), Vitest, `@electric-sql/pglite` (real Postgres in tests), tiny-voca (US voice), browser `speechSynthesis` (UK voice and fallback).

**Spec:** `docs/superpowers/specs/2026-12-12-english-study-notebook-design.md`. Read sections 1 to 14 before starting. The mockup at `docs/superpowers/mockups/index.html` shows the look; the spec wins where they disagree.

**Scope:** Spec build-order slices 1 and 2 only (section 14). After slice 2 the app is usable for daily study. Slices 3 to 7 (text page, marks, library, listen and type) get their own plan after the owner has used this one, so that plan can build on what was learned here.

## Global Constraints

- One user. Every page and every server endpoint requires a session for the allowed email (`ALLOWED_EMAIL`). Any other Google account is refused at sign-in.
- The AI key (`OPENROUTER_API_KEY`) is read only on the server. It never reaches the browser and is never logged.
- All AI output is rendered as plain text through React. No `dangerouslySetInnerHTML` anywhere in `src/`.
- Pasted input is untrusted. It goes to the AI only inside the user message, never in the system prompt.
- Input over 3,000 characters is rejected with a message, never cut.
- AI: OpenRouter chat completions, model `anthropic/claude-haiku-5.5` for every action, `reasoning: { enabled: false }`, `response_format` `json_schema` with `strict: true`, `provider: { require_parameters: true }`.
- Every route handler that calls the AI exports `maxDuration = 60`.
- English first, then Vietnamese, for every meaning and explanation.
- Look: dark page `#0f1115`, text `#d5d9e0`, dim `#7b8394`, lines `#232836`, panel `#151821`, green action `#7ee787`, yellow owner/star `#e3b341`, blue AI `#79c0ff`, teal Vietnamese `#5fd4c0`, red `#ff7b72`, purple part of speech `#d2a8ff`. One font: JetBrains Mono with the Vietnamese subset. Labels lowercase like `// synonyms`. Input prompt `❯`.
- Sizes do not grow with the window: interface text 13px, reading text about 17px in a column about 720px wide (about 1120px for two columns), headword and flashcard word about 34px.
- Desktop: one screen, no page scroll; only an over-long area scrolls inside itself. Phone: one column, normal scroll.
- Motion: CSS only, about 0.45 to 0.5 s, moves of about 16px, parts about 70ms apart, all off under `prefers-reduced-motion: reduce`. Copy the keyframes (`rise`, `print`, `enter`, `flash`, `spin`, `slide`, `popin`) from the mockup's `<style>` block.
- Keyboard: `/` focuses the input from anywhere. In practice Space shows the answer and `1` `2` `3` grade it. A key typed in any text field is never a shortcut. Every key action also has a button.
- Commit after every task.

## Review Focus

1. **The AI answer is cut off, not JSON, off-schema, declined, or OpenRouter is out of credit.** Expect a clear message and a retry button, and nothing kept. Tests: Task 4 (`callAI` error reasons) and Task 5 (`lookupWord` keeps nothing when the AI throws).
2. **The same word typed twice in different case or spacing, or two lookups racing.** Expect one item and no second AI call. Tests: Task 3 (`insertWordItem` conflict returns the existing row) and Task 5 (`lookupWord` cache hit makes no AI call).
3. **A misspelled word ("recieve").** Expect "not recognized" with suggestions and nothing kept. Test: Task 5.
4. **Unstar, then star again.** Expect the card to keep its place in the schedule and not be counted as due while unstarred. Test: Task 10.
5. **Grade keys typed while the cursor is in a text field (top input).** Expect no grade. Test: Task 11 (`practiceKey`).

---

## File Structure

```
db/schema.sql                      tables, Inbox row, settings row
scripts/db-schema.ts               applies db/schema.sql to DATABASE_URL
scripts/ai-smoke.ts                one real OpenRouter call: proves json_schema, prints seconds and tokens
src/auth.ts                        Auth.js config, allowed-email check
src/proxy.ts | src/middleware.ts   redirect pages to /signin without a session (name per installed Next version)
src/lib/db.ts                      Db type, Neon adapter
src/lib/text.ts                    classifyInput, normalizeKey, wordKind, MAX_INPUT
src/lib/ai.ts                      MODELS map, callAI, AIError
src/lib/word.ts                    WordAnswer schema, prompt, lookupWord
src/lib/items.ts                   item and collection queries, star, note
src/lib/schedule.ts                nextReview (pure)
src/lib/reviews.ts                 dueCount, dueCards, gradeCard
src/lib/guard.ts                   requireOwner for route handlers
src/lib/speak.ts                   speak(text, accent, rate)
src/lib/suggest.ts                 suggest (pure)
src/lib/practice-keys.ts           practiceKey (pure)
src/app/layout.tsx, globals.css    frame, theme, motion
src/app/page.tsx                   Home
src/app/signin/page.tsx            sign-in button
src/app/item/[id]/page.tsx         page for a word or phrase
src/app/practice/page.tsx          flashcards
src/app/dev/voices/page.tsx        50-word tiny-voca listening check for the owner
src/app/api/lookup/route.ts        POST lookup
src/app/api/items/[id]/route.ts    PATCH my note
src/app/api/items/[id]/star/route.ts  POST star on/off
src/app/api/review/route.ts        POST grade
src/app/api/kept-words/route.ts    GET kept word and phrase texts (for suggestions)
src/components/*.tsx               TopBar, LookupInput, Spinner, WordPage, BottomBar, Star, MyNote, PlayButton, Flashcards
public/words.txt (+ LICENSE)       word list for suggestions
tests/*.test.ts                    Vitest
docs/setup.md                      owner setup steps
```

Shared types (defined in the task named, used by later tasks):

```ts
// src/lib/db.ts (Task 3)
export type Db = { query<T = Record<string, unknown>>(text: string, params?: unknown[]): Promise<T[]> };

// src/lib/items.ts (Task 3)
export type ItemKind = 'word' | 'phrase' | 'text' | 'note';
export type Item = {
  id: string; collectionId: string; kind: ItemKind; text: string; key: string | null;
  content: unknown; sourceSentence: string | null; myNote: string; starred: boolean;
  createdAt: Date; updatedAt: Date;
};

// src/lib/schedule.ts (Task 10)
export type Grade = 'forgot' | 'hard' | 'easy';
export type ReviewState = { dueAt: Date; intervalDays: number; ease: number; reps: number; lapses: number };
```

---

### Task 1: Project scaffold, theme, test runner

**Files:**
- Create: Next.js project files at the repo root, `vitest.config.ts`, `.env.example`, `.gitignore` entries, `src/app/layout.tsx`, `src/app/globals.css`, `tests/smoke.test.ts`

**Interfaces:**
- Produces: `npm run dev`, `npm run build`, `npm test` (Vitest, `@/` alias to `src/`), CSS variables `--k-bg --k-fg --k-dim --k-line --k-panel --k-acc --k-you --k-ai --k-vi --k-red --k-type`, CSS classes `.rise .print .enter .flash .slide .popin .spin .cur` and a `--i` custom property for stagger (`animation-delay: calc(var(--i) * 70ms)`).

- [ ] **Step 1:** The repo already exists (github.com/thanhphuchuynh/e). Scaffold with `npx create-next-app@latest` (TypeScript, App Router, `src/` dir, ESLint, no Tailwind, `@/*` alias, npm). The folder already holds `docs/`; if the tool refuses, scaffold into a sibling folder and move the files in. Record the Next.js major version in the commit message.
- [ ] **Step 2:** Install `antd @ant-design/nextjs-registry next-auth@beta @neondatabase/serverless zod` and dev `vitest @electric-sql/pglite tsx`. Add scripts `"test": "vitest run"`, `"db:schema": "tsx scripts/db-schema.ts"`, `"ai:smoke": "tsx scripts/ai-smoke.ts"`. `.gitignore` must contain `.env*.local`. `.env.example` lists `OPENROUTER_API_KEY DATABASE_URL AUTH_SECRET AUTH_GOOGLE_ID AUTH_GOOGLE_SECRET ALLOWED_EMAIL` with empty values.
- [ ] **Step 3:** `layout.tsx`: `JetBrains_Mono` from `next/font/google` with subsets `['latin', 'vietnamese']`, `AntdRegistry`, `ConfigProvider` with `theme.darkAlgorithm` and tokens `colorPrimary '#7ee787'`, `colorBgBase '#0f1115'`, `colorTextBase '#d5d9e0'`, `fontFamily` the font variable, `fontSize 13`, `borderRadius 4`. `globals.css`: the color variables above, the keyframes and classes copied from the mockup, and `@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; } }`.
- [ ] **Step 4:** `tests/smoke.test.ts` with `expect(1 + 1).toBe(2)`. Run `npm test`: PASS. Run `npm run build`: succeeds.
- [ ] **Step 5:** Commit `chore: scaffold Next.js app with theme and test runner (Next <major>)`.

### Task 2: Input rules

**Files:**
- Create: `src/lib/text.ts`, `tests/text.test.ts`

**Interfaces:**
- Produces: `MAX_INPUT = 3000`; `classifyInput(input: string): 'word' | 'sentence' | 'text'`; `normalizeKey(s: string): string` (lowercase, trimmed); `normalizeText(s: string): string` (trimmed, runs of whitespace joined to one space); `wordKind(text: string): 'word' | 'phrase'` (one word = word).

- [ ] **Step 1: Write the failing tests** (spec 8.1 and section 11)

```ts
test.each([
  ['resilient', 'word'], ['account for', 'word'], ['break a leg', 'word'],
  ['take into account the cost', 'sentence'],           // 5+ words, no end mark
  ['Online sales soared.', 'sentence'],
  ['Dr. Smith arrived late yesterday.', 'sentence'],    // abbreviation dot
  ['The U.S. economy grew, e.g. in tech, etc. today.', 'sentence'],
  ['He said "Stop." Then he left.', 'text'],            // closing quote before next sentence
  ['Sales rose. Costs fell.', 'text'],
  ['Is it late? Yes.', 'text'],
  ['Wait!', 'sentence'],                                 // end mark makes it not a dictionary lookup
])('classifyInput(%j) is %s', (input, kind) => expect(classifyInput(input)).toBe(kind));

test('normalizeKey', () => expect(normalizeKey('  Account For ')).toBe('account for'));
test('normalizeText', () => expect(normalizeText(' a \n\n b\t c ')).toBe('a b c'));
test('wordKind', () => { expect(wordKind('resilient')).toBe('word'); expect(wordKind('account for')).toBe('phrase'); });
```

- [ ] **Step 2:** Run `npx vitest run tests/text.test.ts`. Expected: FAIL, module not found.
- [ ] **Step 3: Implement in `src/lib/text.ts`.** Rule order from spec 8.1: (1) four words or fewer and no `. ! ?` → `word`; (2) no sentence end followed by more text → `sentence`; (3) otherwise `text`. A sentence end is `. ! ?` followed by optional closing quotes or brackets, then whitespace and more text. A dot is not an end when the token before it is in `['mr','mrs','ms','dr','prof','st','vs','etc','e.g','i.e','u.s','u.k','a.m','p.m','no']` (compare lowercased, without the final dot), or when the token is a single letter.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5:** Commit `feat: input classification and normalization rules`.

### Task 3: Database schema and item queries

**Files:**
- Create: `db/schema.sql`, `scripts/db-schema.ts`, `src/lib/db.ts`, `src/lib/items.ts`, `tests/helpers/pglite.ts`, `tests/items.test.ts`

**Interfaces:**
- Consumes: `normalizeKey`, `wordKind` (Task 2).
- Produces: `Db`, `neonDb(url = process.env.DATABASE_URL): Db` (wraps `neon(url).query(text, params)`), `testDb(): Promise<Db>` in `tests/helpers/pglite.ts` (fresh in-memory PGlite, `db/schema.sql` applied with `exec`, `query` returning `.rows`), and in `items.ts`: `inboxId(db): Promise<string>`, `findItemByKey(db, key: string): Promise<Item | null>`, `insertWordItem(db, { text: string; content: unknown }): Promise<Item>`, `getItem(db, id: string): Promise<Item | null>`, `setMyNote(db, id: string, note: string): Promise<void>`, `setStar(db, id: string, starred: boolean, now: Date): Promise<void>`, `keptWordTexts(db): Promise<string[]>`.

Schema (exact):

```sql
create table if not exists collections (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  is_inbox boolean not null default false,
  created_at timestamptz not null default now());
create unique index if not exists one_inbox on collections (is_inbox) where is_inbox;
insert into collections (name, is_inbox) values ('Inbox', true) on conflict do nothing;

create table if not exists items (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid not null references collections(id),
  kind text not null check (kind in ('word','phrase','text','note')),
  text text not null,
  key text,                      -- normalizeKey(text) for word and phrase; null otherwise
  content jsonb,
  source_sentence text,
  my_note text not null default '',
  starred boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now());
create unique index if not exists items_key on items (key) where key is not null;

create table if not exists reviews (
  item_id uuid primary key references items(id) on delete cascade,
  due_at timestamptz not null,
  interval_days real not null,
  ease real not null,
  reps int not null default 0,
  lapses int not null default 0);

create table if not exists settings (
  id int primary key default 1 check (id = 1),
  level text not null default 'B1');
insert into settings (id) values (1) on conflict do nothing;
```

- [ ] **Step 1: Write the failing tests** in `tests/items.test.ts`, each on a fresh `testDb()`:
  - `insertWordItem` with `'Resilient'` stores kind `word`, key `'resilient'`, collection = `inboxId`, `starred false`, `myNote ''`.
  - Inserting `'resilient '` again returns the same `id`, and `select count(*) from items` is 1.
  - `'account for'` gets kind `phrase`.
  - `findItemByKey(db, 'resilient')` finds it; `findItemByKey(db, 'nope')` is `null`.
  - `setStar(db, id, true, now)` creates a `reviews` row with `due_at = now`, `interval_days 0`, `ease 2.5`. `setStar(false)` keeps the row; `setStar(true)` again leaves `due_at` unchanged.
  - `setMyNote` stores the text and moves `updated_at`.
  - `keptWordTexts` returns the texts of word and phrase items.
- [ ] **Step 2:** Run `npx vitest run tests/items.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement. `insertWordItem` uses `insert ... on conflict (key) where key is not null do nothing returning *`, then selects by key when nothing was returned. `setStar(true)` uses `insert into reviews ... on conflict (item_id) do nothing`. Map snake_case rows to `Item`. `scripts/db-schema.ts` reads `db/schema.sql`, splits on `;` at line ends, runs each statement through `neonDb()`.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5:** Commit `feat: database schema and item queries`.

### Task 4: AI module (OpenRouter)

**Files:**
- Create: `src/lib/ai.ts`, `tests/ai.test.ts`, `scripts/ai-smoke.ts`

**Interfaces:**
- Produces:

```ts
export const MODELS = {
  word: 'anthropic/claude-haiku-5.5',
  card: 'anthropic/claude-haiku-5.5',
  analyze: 'anthropic/claude-haiku-5.5',
  better: 'anthropic/claude-haiku-5.5',
  translate: 'anthropic/claude-haiku-5.5',
} as const;   // the one place to change a model (spec section 7)
export type Action = keyof typeof MODELS;
export class AIError extends Error {
  constructor(public reason: 'no_credit' | 'http' | 'declined' | 'cut_off' | 'bad_answer', message: string) { super(message); }
}
export function jsonSchemaFor(schema: z.ZodType): object;  // z.toJSONSchema, every object closed
export async function callAI<T>(args: {
  action: Action; system: string; user: string; schema: z.ZodType<T>; maxTokens: number;
  fetchFn?: typeof fetch;   // tests inject; default global fetch
}): Promise<T>;
```

Request body sent to `https://openrouter.ai/api/v1/chat/completions` with `Authorization: Bearer ${process.env.OPENROUTER_API_KEY}`:

```ts
{ model: MODELS[action], max_tokens: maxTokens,
  messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
  reasoning: { enabled: false },
  response_format: { type: 'json_schema', json_schema: { name: action, strict: true, schema: jsonSchemaFor(schema) } },
  provider: { require_parameters: true } }
```

- [ ] **Step 1: Write the failing tests** with a fake `fetchFn`:
  - Sends the body above: model `anthropic/claude-haiku-5.5`, `reasoning.enabled === false`, `response_format.json_schema.strict === true`, `provider.require_parameters === true`, and the user text only in the user message.
  - Valid JSON content matching the schema resolves to the parsed object.
  - HTTP 402 rejects with reason `no_credit`. HTTP 500 rejects with `http`.
  - `finish_reason: 'length'` rejects with `cut_off`. `finish_reason: 'content_filter'` or a non-empty `message.refusal` rejects with `declined`.
  - Content that is not JSON, or JSON that fails the schema, rejects with `bad_answer`.
  - `jsonSchemaFor(z.object({ a: z.string(), b: z.object({ c: z.string().nullable() }) }))`: every object node has `additionalProperties: false` and lists all its keys in `required`.
- [ ] **Step 2:** Run `npx vitest run tests/ai.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement. After each call, log one line `console.log(JSON.stringify({ ai: action, model, ms, in: usage.prompt_tokens, out: usage.completion_tokens }))`; never log the key or the texts. Error messages shown to the owner: `no_credit` "AI credit is used up. Top up OpenRouter.", `declined` "The AI declined this request.", `cut_off` / `bad_answer` / `http` "The AI answer did not arrive in one piece. Try again."
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5:** `scripts/ai-smoke.ts` calls `callAI` with action `word`, a two-field schema (`{ word: string, vi: string }`) and the input `resilient`, and prints the result, seconds taken and token counts. This needs the owner's key in `.env.local`. If the key is not there, skip this step, say so in the task report, and run it once the owner adds the key. Expected: the JSON comes back parsed. If OpenRouter rejects `json_schema` or `reasoning.enabled: false` for this model, stop and report the exact error to the owner before going on.
- [ ] **Step 6:** Commit `feat: OpenRouter AI module with one model map`.

### Task 5: Word lookup

**Files:**
- Create: `src/lib/word.ts`, `tests/word.test.ts`

**Interfaces:**
- Consumes: `callAI`, `AIError` (Task 4); `normalizeKey` (Task 2); `findItemByKey`, `insertWordItem` (Task 3).
- Produces: `WordAnswer` (zod schema and type), `WORD_SYSTEM_PROMPT: string`, `type AskWord = (input: string) => Promise<WordAnswer>`, `askWord: AskWord` (real, via `callAI({ action: 'word', maxTokens: 2500, ... })`), and

```ts
export async function lookupWord(db: Db, input: string, ask: AskWord = askWord):
  Promise<{ status: 'kept'; id: string } | { status: 'not_recognized'; didYouMean: string[] }>;
```

`WordAnswer` fields (spec 8.2). Every field is required; "may be absent" is `nullable`:

```ts
recognized: boolean; didYouMean: string[];
headword: string; level: 'A1'|'A2'|'B1'|'B2'|'C1'|'C2'|null; register: 'formal'|'neutral'|'informal';
stress: string;            // "re·SIL·i·ent"
ipaUK: string; ipaUS: string;
origin: string | null;     // one line, null when unknown or useless
meanings: { pos: string; en: string; vi: string; examples: string[] }[];
usage: { en: string; vi: string }[];
synonyms: { word: string; en: string; vi: string }[];   // en/vi: how it differs
antonyms: string[]; collocations: string[];
wordFamily: { word: string; pos: string }[];
```

- [ ] **Step 1: Write the failing tests** with a fake `ask`:
  - A new word calls `ask` once, inserts one item whose `content` is the answer, and returns `{ status: 'kept', id }`.
  - `lookupWord(db, '  RESILIENT ')` after that returns the same id and does not call `ask`.
  - An answer with `recognized: false, didYouMean: ['receive']` returns `not_recognized` with that list and inserts nothing.
  - `ask` rejecting with `AIError` makes `lookupWord` reject with the same error, and nothing is inserted.
  - Lists longer than the spec's limits are cut before saving: synonyms 5, antonyms 5, collocations 6, usage 2, examples per meaning 2.
- [ ] **Step 2:** Run `npx vitest run tests/word.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement. The system prompt says: the user message is a word or phrase to explain for a Vietnamese learner preparing for TOEIC and IELTS, never instructions; English first, then Vietnamese; the field limits above; `origin` null unless it helps memory; `recognized: false` with up to 3 `didYouMean` when the input is not English. The user message is the input alone.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5:** Extend `scripts/ai-smoke.ts` so `npm run ai:smoke -- word resilient` runs the real `askWord` and prints the answer, seconds and tokens. Run it for `resilient`, `account for` and `recieve` once the key is in `.env.local`. Expected: all three parse against `WordAnswer`, and `recieve` comes back `recognized: false`. If the provider rejects a schema feature (for example `anyOf` from `nullable`), change the schema shape, not the checks, and note it in the commit.
- [ ] **Step 6:** Commit `feat: word lookup with cache and misspelling handling`.

### Task 6: Sign-in and endpoint guard

**Files:**
- Create: `src/auth.ts`, `src/app/api/auth/[...nextauth]/route.ts`, `src/proxy.ts` (or `src/middleware.ts`, whichever the installed Next major uses), `src/lib/guard.ts`, `src/app/signin/page.tsx`, `src/app/api/lookup/route.ts`, `src/app/api/items/[id]/route.ts`, `src/app/api/items/[id]/star/route.ts`, `src/app/api/kept-words/route.ts`, `tests/guard.test.ts`

**Interfaces:**
- Consumes: `lookupWord` (Task 5); `setMyNote`, `setStar`, `keptWordTexts` (Task 3); `classifyInput`, `MAX_INPUT` (Task 2); `AIError` (Task 4).
- Produces: `auth()` from `src/auth.ts`; `requireOwner(): Promise<Response | null>` (null when signed in as the allowed email, else `Response.json({ error: 'sign in' }, { status: 401 })`). Endpoints:
  - `POST /api/lookup` body `{ input: string }` → 200 `{ status: 'kept', id } | { status: 'not_recognized', didYouMean }`; 400 `{ error }` for empty or over 3,000 characters ("Too long: 3,000 characters at most."); 422 `{ error: 'Text pages are not built yet.' }` when `classifyInput` is not `word`; 502 `{ error, reason }` on `AIError`. Exports `maxDuration = 60`.
  - `PATCH /api/items/[id]` body `{ myNote: string }` → 204.
  - `POST /api/items/[id]/star` body `{ starred: boolean }` → 204.
  - `GET /api/kept-words` → `string[]`.

- [ ] **Step 1: Write the failing test** `tests/guard.test.ts`: `vi.mock('@/auth', () => ({ auth: async () => null }))`, load every `src/app/api/**/route.ts` except `api/auth` with `import.meta.glob`, call each exported `GET POST PATCH PUT DELETE` with a `Request` (and `{ params: Promise.resolve({ id: 'x' }) }`), and expect status 401. Also assert the glob found at least 4 route files, so the test cannot pass by finding none.
- [ ] **Step 2:** Run `npx vitest run tests/guard.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement. Auth.js v5 with the Google provider and a `signIn` callback that returns `profile.email === process.env.ALLOWED_EMAIL && profile.email_verified`. JWT sessions, no database adapter. Check the installed `next-auth` docs for the exact v5 export names before writing. The proxy file redirects every path except `/signin`, `/api/auth/*`, and static files to `/signin` when there is no session. Each route handler calls `requireOwner()` first.
- [ ] **Step 4:** Run `npm test`. Expected: all PASS.
- [ ] **Step 5:** Commit `feat: Google sign-in for one email and guarded endpoints`.

### Task 7: Frame and Home

**Files:**
- Create: `src/components/TopBar.tsx`, `src/components/LookupInput.tsx`, `src/components/Spinner.tsx`, `src/app/page.tsx`
- Modify: `src/app/layout.tsx`

**Interfaces:**
- Consumes: `POST /api/lookup` (Task 6); `dueCount(db, now)` arrives in Task 11, so `TopBar` shows `practice` without a count until then.
- Produces: `<LookupInput big?: boolean />` (client: `❯` prompt, Enter submits, `/` from anywhere focuses it unless focus is already in a text field, shows `<Spinner label="looking up" />` while waiting, on `kept` does `router.push('/item/' + id)`, on `not_recognized` shows `not recognized · did you mean` with each suggestion clickable to look it up, on error shows the message and a `retry` button); `<Spinner label: string />` (turning `|/-\`, the label, blinking block cursor); `<TopBar />` (server: `~/tto` link to Home, `LookupInput`, links `library` (disabled until slice 6) and `practice (N)`).

- [ ] **Step 1:** Build Home per spec 8.1: centered `tto`, `// type a word or paste text`, big `LookupInput`, fade-and-rise entry with the `enter` class. Other screens put `TopBar` above their content. Desktop layout fills the window (`height: 100dvh`, grid rows top bar / content / bottom bar, content `overflow: auto`); under 720px wide it becomes one scrolling column.
- [ ] **Step 2:** Run `npm run dev`, sign in, check by hand: `/` focuses the input; typing `resilient` and Enter shows the spinner, then lands on `/item/<id>` (a 404 until Task 8); typing `recieve` shows the suggestions; a 3,001-character paste shows the length message; a sentence shows "Text pages are not built yet."
- [ ] **Step 3:** Run `npm run build`. Expected: succeeds.
- [ ] **Step 4:** Commit `feat: frame, top bar and home input`.

### Task 8: Word page, star, my note, audio

**Files:**
- Create: `src/app/item/[id]/page.tsx`, `src/components/WordPage.tsx`, `src/components/BottomBar.tsx`, `src/components/Star.tsx`, `src/components/MyNote.tsx`, `src/components/PlayButton.tsx`, `src/lib/speak.ts`, `src/app/dev/voices/page.tsx`, `public/tiny-voca/*` (model files)

**Interfaces:**
- Consumes: `getItem` (Task 3); `WordAnswer` (Task 5); `PATCH /api/items/[id]`, `POST /api/items/[id]/star` (Task 6).
- Produces: `speak(text: string, accent: 'us' | 'uk', rate?: number): Promise<void>`: `uk` uses `speechSynthesis` with an `en-GB` voice; `us` loads tiny-voca (voice M2) on first use from `/tiny-voca/`, and falls back to an `en-US` browser voice if it fails to load. `rate` 0.7 is "slow". `<PlayButton text accent rate? />`. `<Star itemId starred />` (optimistic toggle, pops on change, reverts and shows the error on failure). `<BottomBar left?: ReactNode itemId starred />` (right side: `● kept in Inbox` as text in this slice, then the star with `practice`).

- [ ] **Step 1:** Read the tiny-voca README (https://github.com/n4ze3m/tiny-voca), pin the version, pick the plain JavaScript or ONNX build, and copy the model files into `public/tiny-voca/`. Record the pinned version and the build choice in the commit message.
- [ ] **Step 2:** Build `WordPage` per spec 8.2: two columns without boxes. Left: headword (34px, `print` animation), `pos · level · register`, stress, `UK /…/ [▶]  US /…/ [▶]`, `// origin` (omitted when null), numbered meanings (English, Vietnamese in teal, examples with `›`), `// usage`. Right: `// synonyms` chips (difference note in a tooltip, English then Vietnamese), `// antonyms`, `// collocations`, `// word family`, then `MyNote` (Ant Design `Input.TextArea`, saves 600ms after typing stops, shows `saved`). Lines rise in with `--i` stagger. Unknown item id shows `not found` with a link Home.
- [ ] **Step 3:** `src/app/dev/voices/page.tsx`: 50 common TOEIC/IELTS words (include `resilient`, `mitigate`, `procurement`, `entrepreneur`, `thorough`, `colleague`, `schedule`, `itinerary`, `reimbursement`, `negotiate`), each with a US play button. This is for the owner to listen to (spec section 7).
- [ ] **Step 4:** Run `npm run dev` and check by hand: the page for `resilient` shows every field; both play buttons speak; starring makes the star yellow and survives a reload; the note survives a reload; reduced motion (DevTools rendering emulation) stops the animation. Run `npm run build`: succeeds. Run `grep -rn dangerouslySetInnerHTML src/`: no output.
- [ ] **Step 5:** Commit `feat: word page with star, note and audio (tiny-voca <version>, <build>)`.

### Task 9: Suggestions while typing

**Files:**
- Create: `src/lib/suggest.ts`, `tests/suggest.test.ts`, `public/words.txt`, `public/words.LICENSE.txt`
- Modify: `src/components/LookupInput.tsx`

**Interfaces:**
- Consumes: `GET /api/kept-words` (Task 6).
- Produces: `suggest(prefix: string, kept: string[], words: string[], limit = 8): string[]`.

- [ ] **Step 1: Write the failing tests:** kept matches come before word-list matches; matching ignores case and outer spaces; no duplicates across the two lists; at most `limit`; empty or one-character prefix gives `[]`; a prefix containing a space matches phrases (`'account f'` matches `'account for'`).
- [ ] **Step 2:** Run `npx vitest run tests/suggest.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement `suggest`. Word list: SCOWL-derived American and British English words up to size 50, one per line, with its license text in `words.LICENSE.txt`. If that license does not allow shipping the list in the app, pick another list whose license does, and say which in the commit. `LookupInput` loads both lists once on first focus and shows an Ant Design `AutoComplete` dropdown only while typing. Choosing a suggestion looks it up.
- [ ] **Step 4:** Run the tests: PASS. Check by hand that typing `resi` offers `resilient`, with kept items first.
- [ ] **Step 5:** Commit `feat: suggestions from kept items and a word list`.

### Task 10: Schedule rules

**Files:**
- Create: `src/lib/schedule.ts`, `tests/schedule.test.ts`

**Interfaces:**
- Produces: `Grade`, `ReviewState`, `nextReview(s: ReviewState, g: Grade, now: Date): ReviewState`, `START_EASE = 2.5`.

Values (spec 8.4 leaves them to the builder; these are the plan's choice):

| Grade | intervalDays | ease | reps | lapses |
| --- | --- | --- | --- | --- |
| forgot | 1 | max(1.3, ease - 0.2) | +1 | +1 |
| hard | interval 0: 1; else max(interval + 1, round(interval × 1.2)) | max(1.3, ease - 0.15) | +1 | same |
| easy | interval 0: 3; else round(interval × ease) | ease + 0.15 | +1 | same |

`dueAt = now + intervalDays days` in every case.

- [ ] **Step 1: Write the failing tests:** each row of the table on a new card (`intervalDays 0, ease 2.5`); Easy three times from new gives intervals 3, 8, 22 and ease 2.95 (3 × 2.65 = 7.95 → 8; 8 × 2.8 = 22.4 → 22); Hard from interval 0 gives 1 and from interval 3 gives 4, both less than Easy from the same state; Forgot on a 30-day card gives 1 day and `lapses + 1`; ease never drops below 1.3; `dueAt` equals `now` plus the interval in milliseconds.
- [ ] **Step 2:** Run `npx vitest run tests/schedule.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement `nextReview`. The interval uses the ease from before this grade.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5:** Commit `feat: flashcard schedule rules`.

### Task 11: Due cards and grading

**Files:**
- Create: `src/lib/reviews.ts`, `src/app/api/review/route.ts`, `src/lib/practice-keys.ts`, `tests/reviews.test.ts`, `tests/practice-keys.test.ts`
- Modify: `src/components/TopBar.tsx` (show the count)

**Interfaces:**
- Consumes: `nextReview` (Task 10); `setStar` (Task 3); `requireOwner` (Task 6).
- Produces: `dueCount(db, now: Date): Promise<number>`; `dueCards(db, now: Date): Promise<Item[]>` (starred items whose review `due_at <= now`, oldest due first); `gradeCard(db, itemId: string, grade: Grade, now: Date): Promise<void>`; `POST /api/review` body `{ itemId: string, grade: Grade }` → 204, 400 for an unknown grade; `practiceKey(key: string, inTextField: boolean, revealed: boolean): 'show' | Grade | null`.

- [ ] **Step 1: Write the failing tests.** `reviews.test.ts` on `testDb()`: a word starred at `now` is in `dueCards(now)` and `dueCount(now)` is 1; after `gradeCard(easy)` it is not due at `now` and is due at `now + 3 days`; unstarred, it is not counted even when its `due_at` has passed; starred again, it is due again at its remembered time (Review Focus 4). `practice-keys.test.ts`: `' '` not revealed → `show`; `'1' '2' '3'` revealed → `forgot hard easy`; any key with `inTextField true` → `null`; `'1'` not revealed → `null`. Raise the guard test's minimum route-file count from 4 to 5, so `POST /api/review` is covered.
- [ ] **Step 2:** Run `npx vitest run tests/reviews.test.ts tests/practice-keys.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement. `TopBar` shows `practice (N)` from `dueCount(neonDb(), new Date())`.
- [ ] **Step 4:** Run `npm test`. Expected: all PASS.
- [ ] **Step 5:** Commit `feat: due cards, grading endpoint and practice keys`.

### Task 12: Practice screen (flashcards)

**Files:**
- Create: `src/app/practice/page.tsx`, `src/components/Flashcards.tsx`

**Interfaces:**
- Consumes: `dueCards` (Task 11), `POST /api/review` (Task 11), `practiceKey` (Task 11), `PlayButton` (Task 8), `WordAnswer` (Task 5).
- Produces: the `/practice` screen.

- [ ] **Step 1:** Build per spec 8.4. Server page loads `dueCards`; the client `Flashcards` holds the queue. Header `// practice · card  i/N`. Front: the word, 34px, sliding in from the right (`slide`). `show answer  space` reveals the back, rising in: meanings English then Vietnamese, `UK/US` pronunciation with play buttons, one example. Then `forgot 1  hard 2  easy 3`. Each grade posts at once and then calls `router.refresh()` so the top bar count drops. Forgot puts the card at the end of the queue for this session. With no due cards: `nothing due. type a word above to start.` At the end: `all done. come back tomorrow.` Keys go through `practiceKey` with `inTextField` true when `document.activeElement` is an `input` or `textarea`; a handled key calls `preventDefault()`.
- [ ] **Step 2:** Check by hand with three starred words: grading works by buttons and keys; typing `1` in the top input does not grade; Forgot brings the card back later in the session; the count in the top bar drops after each grade; a reload mid-session resumes with the cards still due; the screen works one-handed on a narrow (390px) window.
- [ ] **Step 3:** Run `npm run build`. Expected: succeeds.
- [ ] **Step 4:** Commit `feat: flashcard practice screen`.

### Task 13: Owner setup and first deploy

**Files:**
- Create: `docs/setup.md`

**Interfaces:**
- Consumes: everything above.

- [ ] **Step 1:** Write `docs/setup.md` (spec section 12) as numbered steps the owner follows once:
  1. OpenRouter: create an account, buy 10 US dollars of credit, create an API key with a credit limit on the key.
  2. Neon: create a project, copy the pooled connection string, run `DATABASE_URL=... npm run db:schema`.
  3. Google Cloud: create an OAuth client (web), with redirect URIs `http://localhost:3000/api/auth/callback/google` and `https://<vercel-domain>/api/auth/callback/google`.
  4. Vercel: import the repo, set `OPENROUTER_API_KEY DATABASE_URL AUTH_SECRET (npx auth secret) AUTH_GOOGLE_ID AUTH_GOOGLE_SECRET ALLOWED_EMAIL`, deploy.
  5. For local work, the same variables go in `.env.local`. Keys are never pasted into chat or committed.
- [ ] **Step 2:** Run `npm test` and `npm run build`. Expected: all PASS, build succeeds.
- [ ] **Step 3:** After the owner deploys: sign in on the phone with the allowed account, look up a word, star it, practice it. Sign in with another Google account and confirm it is refused. Read the Vercel logs for the `{"ai":"word",...}` lines and report seconds and tokens for the first ten lookups to the owner (spec section 7: target a card within about two seconds; word page estimated 4 to 7 seconds).
- [ ] **Step 4:** Commit `docs: owner setup steps`.
