# English study notebook: design

Date: 2026-12-12
Status: approved by the owner on 2026-12-13. The motion rule in 8.0 was
made stronger after that, at the owner's request. On 2026-12-14 the owner
changed the AI to one model, Claude Haiku 5.5, called through OpenRouter
(section 7).

Lines marked **(owner)** were decided by the owner in conversation.
Lines marked **(call)** were decided by the designer and the owner has not
explicitly confirmed them. The owner can overturn any call.

## 1. Intent and why

The owner studies English with TOEIC and IELTS as the backdrop. When
studying, the owner needs to do two things: take notes and repeat what was
noted. Today the dictionary lives in one place and notes live in another.
Looking something up breaks the flow, so notes do not get written, and
nothing gets repeated.

This app is one loop, not a set of features: **(owner)**

```
type or paste  ->  read the explanation  ->  star what matters  ->  practice it later
```

An earlier design had seven screens (word card, sentence analysis,
paragraph, collections, review, dictation, settings), three side panels
and three different rules for saving. The owner found that it felt like
many separate features and asked for a simpler flow with the same
features. **(owner)** The app now has four places:

| Place | What it is for |
| --- | --- |
| Home | One input. |
| Page | The explanation of what was typed: a word, a sentence, or a longer text. |
| Practice | One session: the flashcards that are due, then a few sentences to listen to and type. |
| Library | Everything that was looked up, in collections. Also the owner's notes, the level setting, and export. |

Five things were merged to get there. The owner approved all five.
**(owner)**

1. Three result screens became one page: the text on top, the explanation
   under it.
2. A sentence and a longer text use the same page and the same actions.
   The only difference: for one sentence, the analysis and the better
   version run by themselves.
3. No side panels. Results appear as sections under the text.
4. Review and dictation became one "practice" session.
5. One rule for saving: every lookup is kept by itself. A star puts it
   into practice.

## 2. Goals

1. **Word lookup.** Typing a single word or short phrase returns a
   dictionary page: pronunciation, meanings, synonyms, antonyms,
   collocations, examples. **(owner)**
2. **Sentence and text analysis.** One sentence gets a full analysis right
   away: structure, grammar, meaning of each part, and the sentence
   rewritten at a higher IELTS band with the reasons. In a longer text,
   the owner marks the parts that are not understood, and the app
   explains those parts: meaning in context, why that word was used, and
   the grammar around it. **(owner)**
3. **Collections.** Everything looked up is kept and can be sorted into
   collections, like a notes app with English support as the core.
   **(owner)**
4. **Practice by flashcards with a schedule.** Starred words and phrases
   come back on a schedule. Hard ones return sooner. **(owner)**
5. **Two languages.** Every meaning and explanation is given in English
   first, then Vietnamese. **(owner)**
6. **Listen and type.** The app reads a sentence from the owner's starred
   material aloud, the owner types what was heard, the app shows the
   difference. **(owner)**
7. **Works on phone and laptop.** The app is hosted on the internet.
   **(owner)**

Success looks like this:

- Looking up a word and putting it into practice takes two actions: type
  and press Enter, then press the star.
- The practice link, visible on every screen, shows how many cards are
  due.
- A practice session is comfortable on a phone with one hand.
- The owner never has to decide where something goes before reading it.

## 3. Non-goals for the first version

- **Writing practice** (fill the blank, write your own sentence and the AI
  corrects it). The owner wants this later, after flashcards. **(owner)**
- More than one user, sharing, public pages. **(call)**
- Folders inside folders. Collections are one flat list. **(call)**
- Words appearing piece by piece while the AI writes. The first version
  shows a loading state, then the full answer. **(call)**
- Import from other apps, export to Anki, offline use, native mobile app.
  **(call)**
- Practicing only one collection at a time. Practice covers all due
  cards. **(call)**
- Mock tests, a real band score for an essay, listening practice on
  outside audio ("listen and type" on the owner's own sentences is in,
  see 8.4). **(call)** The rough "about band 5" shown with a better
  version in 8.3 is not a band score.
- **Speaking practice.** The owner wants this later, see section 15.
  **(owner)**

## 4. Anti-goals

These would make the app a failure even if it technically works.

- **Capture is slower than the old way.** If looking up a word takes more
  steps than opening a dictionary tab, the app loses its reason to exist.
- **Starred items never come back.** A collection nobody practices is a
  graveyard.
- **The owner has to learn the app.** More than one way to save, or a
  result that hides in a panel, brings back the "many separate features"
  feeling the owner rejected.
- **Strangers can spend the owner's AI credit or read the owner's data.**
  Every page and every server endpoint must require sign-in.
- **Study progress is lost.** Kept items and each card's place in the
  schedule must survive for months.

## 5. Constraints

- One user only: the owner.
- The AI key stays on the server. It never reaches the browser.
- AI use is billed per request. A ChatGPT or Claude chat subscription does
  not pay for it. The owner needs an API key.
- Pasted text is untrusted input. It may contain text that looks like
  instructions to the AI. The server treats it only as text to analyze, and
  the browser renders all AI output as plain text, never as HTML.
- An analysis request can take tens of seconds. The hosting setup must
  allow a request of at least 60 seconds.

## 6. Approaches considered

**A. Runs on the owner's laptop.** One command starts it, data sits in one
file on disk. Smallest build, private, no login. Laptop only, so no
practice on a phone.

**B. Hosted on the internet. Picked. (owner)** Works on phone and any
computer. Costs more to build: needs sign-in, hosting, and an online
database.

**C. Browser only, no server.** Static page, data in browser storage, key
pasted into settings. Dropped: clearing browser data would delete months of
flashcard history, and the key would sit in the browser.

Why B: the owner chose phone access over the smaller build.

## 7. How it gets made

All of these are designer calls. **(call)**

| Piece | Choice | Reason |
| --- | --- | --- |
| App | One Next.js project in TypeScript: pages and server endpoints together | One codebase, one deploy |
| Hosting | Vercel | No server to maintain |
| Database | Postgres on Neon | Hosted, no maintenance, standard SQL |
| Sign-in | Google sign-in, with one allowed email address set in server config | No passwords to store, nothing to brute-force |
| AI | OpenRouter, called with `fetch` from the server, key in the server variable `OPENROUTER_API_KEY`. One model for all five actions: Claude Haiku 5.5 (`anthropic/claude-haiku-5.5` on OpenRouter), thinking off | Cheapest fast model found; OpenRouter lets the owner try other models by changing one line **(owner)** |
| AI output shape | Structured outputs, so every answer arrives as data matching a fixed schema | The card and the breakdown have fixed fields |
| Interface parts | Ant Design components for React (inputs, buttons, popups, menu) | Standard and simple **(owner)** |
| Audio (reading aloud) | US voice: tiny-voca, a small text-to-speech model that runs in the browser. UK voice: the browser's built-in speech voice | Free, no extra service, no key. tiny-voca sounds the same on every device **(owner)** |
| Typing suggestions | A word list shipped with the app, matched in the browser | Instant and free |

Notes on audio:

- tiny-voca: https://github.com/n4ze3m/tiny-voca, Apache-2.0. English,
  American accent only, two voices (F2 female, M2 male). **(owner chose
  it)**
- It has no British voice, so the UK play button uses the browser's
  built-in voice. The two buttons do not sound like the same speaker.
  **(owner accepted this)**
- The app uses voice M2. The author says F2 sounds younger than intended.
  **(call)** No voice setting in the first version.
- The model file is about 8MB in the plain JavaScript build and 18MB in
  the ONNX build. The app loads it at the first press of a US play
  button, not at page load, and keeps a copy with the app's own files
  instead of loading it from another site. **(call)**
- Fallback: if tiny-voca does not load, the US button uses the browser's
  US voice. A play button never does nothing. **(call)**
- Known limit, from its README: "Foreign names and odd spellings are
  often read wrong." How well it reads single dictionary words is not
  tested. The builder tests it on a list of about 50 exam words early in
  slice 1. If many are wrong, tell the owner before going further.
- The project was four weeks old on 2026-12-12. The builder pins the
  version used.

Notes on the AI choice:

- All AI calls live in one server module. It calls OpenRouter's
  chat completions endpoint (`https://openrouter.ai/api/v1/chat/completions`)
  with plain `fetch`; no AI SDK. **(call)**
- **One model for everything. (owner, 2026-12-14)** Word lookup, the card
  for each mark, `analyze`, `better version` and `translate` all use
  Claude Haiku 5.5. The owner compared Opus, Sonnet, DeepSeek V4 Flash,
  GPT-5 nano and mini, and Gemini Flash-Lite on cost and speed, and
  picked Haiku. This replaces the earlier choice of Opus for `analyze`
  and `better version`.
- **Changing the model. (owner)** The AI module holds one small map from
  action to OpenRouter model name. Trying another model for one action
  is a one-line change and a redeploy. No settings screen, no model per
  request. **(map in code, not server variables: call)**
- Thinking is off: `reasoning: { enabled: false }` in the request.
  OpenRouter documents that Haiku 5.5 accepts this at effort `high` or
  below. If `analyze` turns out too shallow, the first thing to try is
  thinking on at effort `low` for that one action, then a bigger model.
- Answers use `response_format` with `type: "json_schema"` and
  `strict: true`, and `provider: { require_parameters: true }` so
  OpenRouter only routes to providers that honor the schema. The server
  still parses and checks each answer against the schema and treats a
  bad answer as a failed call (section 10). OpenRouter's Haiku 5.5 page
  lists `response_format` as accepted but does not say `json_schema`
  outright, so the builder proves it with one real call at the start of
  slice 1.
- **Cost. (estimate, not measured)** About 2 to 4 US dollars a month at
  30 words, 30 sentences and 5 longer texts a day. OpenRouter passes on
  the provider's price (0.10 US dollars per million input tokens, 0.50
  per million output) and adds about 5.5% when credit is bought. The
  builder logs the token counts OpenRouter returns for each call and
  reports the real cost after slice 3.
- **Waits. (estimate, not measured)** About 1.5 to 2 seconds for a mark
  card, 4 to 7 seconds for a word page, 8 to 13 seconds for a sentence
  analysis. Target: a card within about two seconds. The builder
  measures early. If the word page feels slow, the fix is showing the
  answer as it is written (section 15), not a different model.
- One call returns one complete answer to the browser. The server may
  stream from OpenRouter if long answers hit timeouts; builder's call.
- A request the AI declines, or that comes back cut off or not matching
  the schema, is a failed call: show a clear message, keep nothing.
  No fallback model in the first version.
- Free tiers of the host and database are expected to be enough for one
  user. The builder checks current limits while planning.

## 8. Screens

### 8.0 Rules for every screen

- **The same frame everywhere. (call)** A top bar and, on a page, a
  bottom bar.
  - Top bar: the app name (goes to Home), the input, and two links:
    `library` and `practice`, the second with the count of due cards.
  - Bottom bar, on every page: on the left, what this page can do. On the
    right, where the page is kept (a collection picker) and the star.
- **One rule for saving. (owner)**
  - Every lookup is kept by itself, in the collection "Inbox", the moment
    its answer arrives. There is no save button anywhere.
  - The star puts a thing into practice. A starred word or phrase is a
    flashcard. A starred text gives its sentences to "listen and type".
  - Taking the star off takes the thing out of practice. It stays kept,
    and its place in the schedule is remembered if it is starred again.
    **(call)**
  - The collection picker moves the page to another collection.
- **One screen, no page scroll, on desktop. (owner)** The app fills the
  window like a desktop program. The top bar and the bottom bar stay in
  place, and the text the owner typed stays in view. When an explanation
  is too long for the window, only its own area scrolls. The same holds
  for a long list, and for a very long text (8.3).
- **Phone.** One column with normal scrolling. The bottom bar wraps to
  two lines when it does not fit. **(call)**
- **Look. (owner asked for "coder style"; the details are calls)** The
  app looks like a code editor. Dark page. One monospace font that
  supports Vietnamese, for everything. No boxes or cards around content.
  Green for the main action, yellow for the owner's marks and for stars,
  blue for AI marks, teal for Vietnamese. Labels are lowercase and
  written like code comments (`// synonyms`). The input is a prompt
  (`❯`). Content is centered as a block.
- **Keyboard. (call)** `/` moves the cursor to the input from anywhere.
  On a page, Enter explains the waiting marks. In practice, Space shows
  the answer, `1` `2` `3` grade it, and Enter checks a typed sentence.
  Every key action also has a button.
- **Size. (owner: an earlier mockup was "too big")** Normal sizes, the
  same at every window size. Interface text 13px. Reading text about
  17px, in a column about 720px wide. The column widens to about 1120px
  when two sections sit side by side. Headword and flashcard word about
  34px. Nothing grows with the window.
- **Motion. (owner asked for animation twice; the list is a call)** The
  owner found a first set, 0.3 seconds and moves of 8px, too quiet to
  notice. Motion must be clearly visible: about half a second, moves of
  about 16px, parts arriving about 70ms apart. CSS only, no animation
  library:
  - a new screen fades in, and its parts rise in one after another
  - the headword, the flashcard word, and every line of an analysis or a
    better version are printed from left to right, like text arriving
    in a terminal
  - a new waiting mark flashes yellow, then settles to its dashed
    underline; its chip pops into the "marked" row
  - an explained mark's highlight sweeps in from left to right
  - a card's lines rise in one after another; while the AI works, the
    card or the section shows a turning `|/-\` spinner, "analyzing", and
    a blinking block cursor
  - while "analyze" or "better version" runs, a glowing line moves along
    the bottom bar; then the AI marks sweep in as a wave, and the action
    pops as it turns into `✓ analyzed`
  - the "explain N" button and the star pop when they change
  - a flashcard slides in from the right; its answer rises in
  - rows and chips react to hover
  - all motion is off when the device asks for reduced motion
  - the text of a text page only fades in. It must not move, because a
    card that is open would end up in the wrong place.
- The owner rejected four earlier looks: a paper notebook with
  handwriting and several pen colors (too complicated), a gray page with
  white cards (looks like office software, too much empty space), notes
  in a side column (text felt lost), and a light page with a large serif
  (too big, not coder style). Do not drift back to these. The owner also
  rejected the seven-screen structure described in section 1.

### 8.1 Home

One input in the middle of the page, like a search engine. Nothing else
except the two links in the corner. **(owner)**

```
~/tto                                          library   practice (3)

                              tto
                   // type a word or paste text
            [ ❯                                   ↵ ]
```

Pressing Enter opens the page for what was typed (8.2 or 8.3). On every
other screen the input sits in the top bar, so the next lookup starts
from anywhere. **(owner: one input, Enter shows result; call: the input
in the top bar)**

**What opens. (call)** There is no visible mode switch. The app decides
from the input, in this order:

1. Four words or fewer with no sentence-ending punctuation: the page is a
   dictionary page (8.2). This lets phrasal verbs and idioms such as
   "account for" or "break a leg" get one.
2. One sentence, meaning no sentence-ending punctuation followed by more
   text: the text page (8.3), and "analyze" and "better version" start by
   themselves.
3. Anything else: the same text page (8.3). Nothing starts until the
   owner asks.

Details of the rule, found while testing the mockup:

- A dot after a common abbreviation (Mr., Dr., e.g., etc., U.S.) does not
  end a sentence. "Dr. Smith arrived late yesterday." is one sentence.
- A closing quote or bracket may sit between the end mark and the next
  sentence: `He said "Stop." Then he left.` is two sentences.
- Five or more words with no end mark, such as "take into account the
  cost", count as one sentence. The AI treats them as a fragment.
- The rule is a guess from punctuation and will sometimes be wrong. A
  wrong guess is cheap: cases 2 and 3 open the same page with the same
  actions. The only loss is one automatic analysis that was not wanted,
  or one extra click to ask for it.

**Looked up before. (call)** If the same word, phrase or text was looked
up before, the app opens the kept page. No AI call. A word or phrase is
compared in lowercase with outer spaces removed; a text is compared after
joining runs of spaces.

**Length limit. (call)** Input over 3,000 characters is rejected with a
message. It is never cut silently.

**Suggestions while typing. (owner asked for suggestions; mechanism is a
call)** A dropdown under the input, shown only while typing. Kept items
that match come first, then matches from the word list. The mockup does
not show the dropdown.

**Misspelling. (call)** If the AI does not recognize the input as English,
the answer is "not recognized" plus "did you mean ...", and nothing is
kept.

### 8.2 Page for a word or phrase

```
~/tto  [ ❯ resilient                    / ]        library   practice (3)

resilient: adjective · C1 · neutral             // synonyms
re·SIL·i·ent  UK /rɪˈzɪliənt/ [▶]  US /…/ [▶]   tough  adaptable  robust
// origin Latin resilire, "to jump back"        // antonyms
1  able to recover quickly after something …    fragile  vulnerable
   có khả năng phục hồi nhanh sau khó khăn      // collocations
   › Small businesses proved remarkably …       remarkably resilient  …
2  (of a material) returning to its shape …     // word family
// usage                                        resilience (n)  …
   resilient to / against + noun …              [ add your own note     ]

word                                    ● kept in [Inbox v]   ☆ practice
```

Fields:

- Headword, UK and US pronunciation symbols, one play button for each.
  The US button uses tiny-voca, the UK button uses the browser voice (see
  section 7). **(owner)**
- Stress: the word split into syllables with the stressed one marked, as
  in "re·SIL·i·ent". **(owner)**
- Word origin: one line on where the word comes from, when that helps to
  remember it. Left out when the origin is unknown or says nothing
  useful. **(owner: origin; call: one line, may be left out)**
- Usage: one or two notes on how the word is used. Typical patterns
  ("resilient to + noun"), what it is used about, and a common mistake if
  there is one. **(owner)**
- One or more meanings. Each has part of speech, an English definition, a
  Vietnamese meaning, and one or two English example sentences. **(owner)**
- Up to five synonyms, each with a short note on how it differs. Up to
  five antonyms. **(owner: synonyms and antonyms; call: the difference
  note)**
- Up to six collocations. **(owner)**
- Word family, level (CEFR), and register (formal, neutral, informal).
  **(call)** Word forms are tested directly in TOEIC, and register matters
  in IELTS writing.
- "My note": free text the owner can add. It is always there, because the
  page is already kept. It saves by itself. **(call)**

Layout: two columns with no boxes. Left: headword, stress, pronunciation,
origin, meanings, usage. Right: synonyms, antonyms, collocations, word
family as chips, then the note. A synonym's difference note shows on
hover.

Bottom bar: the collection picker and the star. The star makes this word
a flashcard, due right away.

Known limit: pronunciation symbols come from the AI and are occasionally
wrong. If this becomes a problem, add a dictionary data source for that one
field.

### 8.3 Page for a sentence or a longer text

One page for both. The text is on top and stays there. Everything the app
says about it appears under it, as sections. **(owner)**

```
~/tto  [ ❯ Online sales soared in the third…  / ]   library   practice (3)

  Online sales [soared] in the third quarter, [accounting for] almost
  half of total revenue. {In contrast,} in-store purchases declined
  {steadily,} {despite} {a sharp increase in} advertising spending. [▶]

  // marked  soared  accounting for  In contrast  steadily  despite  …

  // grammar, sentence by sentence     |  // better version · about band …
  Online sales soared in the third …   |  + Online sales surged in the …
  Doanh số trực tuyến tăng vọt …       |  // why it is better
  • Past simple ("soared"): the …      |  1 "a marked rise in … expenditure"
  • Participle clause …                |    is a second formal way …

explain 2 ↵   analyze   better version   translate
                                        ● kept in [Inbox v]   ☆ practice
```

`[ ]` is a mark the owner made (yellow). `{ }` is a mark the AI made
(blue).

**The bottom bar has the same actions for one sentence and for a long
text. (owner)**

| Action | What it does | AI call |
| --- | --- | --- |
| `explain N ↵` | Explains the N marks that are waiting. Shown only while marks wait. | one |
| `analyze` | Adds the analysis section, and marks in blue what is worth noticing. | one |
| `better version` | Adds the better version section. | one |
| `translate` | Shows the Vietnamese translation under the text. Press again to hide. | one, first time only |

A play button at the end of the text reads it aloud with tiny-voca.

**The one difference. (owner)** When the input is one sentence, `analyze`
and `better version` start by themselves as the page opens. For a longer
text nothing starts until the owner asks, so the owner reads first and
pays for nothing unasked.

An action that has run shows a tick (`✓ analyzed`) and does nothing when
pressed again. Its result stays with the page. **(call)**

#### Marks: click, wait, Enter

The owner decides what the AI explains. **(owner, picked from four mockup
variants)**

**Mark.** Click one word, or drag across several words. The marked part
turns yellow with a dashed underline. This means "waiting": no AI call
has been made. A new mark replaces any mark it overlaps. Clicking a
waiting mark removes it. The owner can make several marks before going
on. **(owner chose click and drag over free drawing; owner: a mark alone
does not call the AI)**

On a touch screen, a tap marks one word, and a long press followed by a
drag marks several. A normal swipe still scrolls. **(call)** Dragging must
never block scrolling of a long text.

Three things the mockup had to get right for touch. The builder keeps
them:

- A swipe makes the browser cancel the touch. The app then drops the
  half-made selection. No mark is made.
- After the long press, the app stops the page from scrolling until the
  finger lifts. This needs a touch-move listener that is not passive.
- After a tap, the browser sends a mouse click as well. That click must
  not remove the mark the tap just made, and must not close a card that
  was just opened.

**Press Enter to explain. (owner)** Enter starts the AI. The bottom bar
also shows an `explain N` button while marks are waiting, for touch
screens and for the mouse. One AI call explains all waiting marks
together. **(call: one call for all, and the button)**

Each explained mark gets a solid highlight with a wavy underline, like a
warning in a code editor. The card of the first one opens next to it. It
says "analyzing" while the AI works, then shows:

```
+----------------------------------+
| accounting for                   |
| phrasal verb · "account for"     |
| forming a part of a total        |
| chiếm (một phần trong tổng số)   |
| // why this word …               |
| [☆ practice] [more]      remove  |
+----------------------------------+
```

- the part, and what it is (part of speech or kind of phrase, base form)
- meaning in this sentence
- why this word was used here

`more` adds the grammar around it. `remove` deletes the mark, but never a
flashcard already made from it. Clicking outside closes the card.
Clicking a mark opens its card again with no new AI call. One card is
open at a time. **(call: what shows first, what sits behind "more")**

**The star on a card** makes a flashcard under the base form ("soar",
"account for"). It uses the data already in the card, so there is no
second AI call. The flashcard keeps the original sentence, so the owner
recalls it in real context. It is kept as a word or phrase item in the
same collection as the page. **(owner approved the idea; details are calls)**

**The "marked" row. (call)** Under the text, one chip for every mark, in
text order: yellow for the owner's, blue for the AI's, dashed while
waiting, with a star when it is in practice. Clicking a chip opens that
mark's card. This row replaces the side panel that listed all marks in
the earlier design. It is hidden when there are no marks.

Every explanation is English first, Vietnamese below. **(owner)**

Rules found while testing the mockup. The builder keeps them:

- The card never grows past the window. When `more` makes it long, its
  middle part scrolls and the star, `more`, `remove` stay visible.
- Enter explains whenever marks are waiting, wherever the keyboard focus
  is, except while the owner types in the input. A focused button must
  not fire as well.
- On a narrow screen the bottom bar wraps. The `explain N` button is
  always visible there, because a phone has no Enter key outside an
  input.
- If the AI call fails, the marks stay waiting, a message says so, and
  Enter tries again.

Earlier the owner wanted the explanation to appear right away at each
mark. The owner replaced that with Enter. Reasons seen so far: a wrong
mark costs nothing, and several marks cost one call.

Known limit: the wait after Enter is a few seconds and is not yet
measured. The card covers a few lines of text while open; that is
accepted.

#### Section: analysis

Made by `analyze`. One AI call returns the section and the blue marks.

- **For one sentence. (owner)**
  - Structure: the sentence split into its parts. Each part has its role
    (subject, verb, time, linker, clause) and its Vietnamese meaning. In
    the sentence on top, each part takes the color of its role.
  - Grammar: the grammar points of the sentence: sentence type, tense and
    why, special structures.
- **For a longer text. (owner)** Grammar, sentence by sentence: each
  sentence, its Vietnamese translation, and its grammar points. No
  structure split and no role colors.
- **Blue marks. (owner)** The AI marks what is worth noticing in the
  text. It chooses from the owner's level (8.5) and marks about three
  things per sentence at most, and at most twelve in one text. **(call:
  the limit of twelve, so a long text still answers in time)**
  - Blue marks arrive already explained. The same `analyze` call returns
    the content of each card: what it is, meaning here, why this word,
    grammar. They never wait and never need `explain`. **(call)**
  - They open cards the same way as the owner's marks, with the same
    star.
  - A blue mark never replaces a mark the owner made.

#### Section: better version

Made by `better version`. **(owner asked for it on sentences; offering it
on a longer text is a call)**

- The text rewritten at a higher IELTS band, with a play button. The
  original is not repeated in the section: it is at the top of the page.
- Above it, the estimated band of the original and of the rewrite
  ("about band 5 → 7").
- **Why it is better. (owner)** A numbered list. Each line names what
  changed, why the new form scores higher, and which IELTS criterion it
  serves (vocabulary, grammar, coherence).

Details, all **(call)**:

- The rewrite keeps the meaning. It does not add facts.
- The rewrite aims about one and a half bands above the original. If the
  original is already about band 7.5 or above, the app says so and gives
  an equally good alternative version instead.
- The band numbers are rough. A sentence or a paragraph is too little for
  a real band score. The screen says "about".

#### Layout and keeping

- One section: it sits under the text in the reading column. Two
  sections: side by side, analysis left, better version right, and the
  column widens. On a phone they stack.
- The text, the translation and the "marked" row do not scroll away. A
  long section scrolls inside its own area. In the mockup, one sentence
  with both sections fits a 1280 by 633 window with no scrolling.
- **A text taller than its space. (call)** With no section open, the
  text scrolls inside the reading area. With a section open, the text
  area takes at most about 40% of the window height and scrolls inside
  itself; the sections get the rest. The page itself never scrolls on
  desktop. The mockup's sample is short and does not show this.
- **The page keeps itself. (owner)** It is kept in Inbox when its first
  AI answer arrives: for one sentence that is as it opens; for a longer
  text it is the first `explain`, `analyze`, `better version` or
  `translate`. Pressing the star or changing the collection also keeps
  it at once, with no AI answer needed. Every later change updates it.
  Closing the tab loses nothing. A pasted text that was never sent to
  the AI, never starred and never moved is not kept.
  Waiting marks are not kept; they are lost when the page closes.
- **The star on the page** gives its sentences to "listen and type" in
  practice (8.4). It does not make flashcards; the stars on the cards do
  that.
- Waits: `analyze` and `better version` each take several seconds
  (estimate in section 7), with "analyzing" and a blinking cursor in the
  section until the answer is there. The two run at the same time.

### 8.4 Practice

One button, one session. First the flashcards that are due, then a few
sentences to listen to and type. **(owner approved merging review and
dictation)**

```
// practice · card                    1/5      // practice · listen and type      4/5
                                               listen, then type what you hear  [▶ play] [slow]
            resilient                          [ ❯ online sales soared in the third …      ↵ ]
                                               // you heard 12 of 14 words
   [ show answer  space ]                      online sales soared in the third quarter
   then: [forgot 1] [hard 2] [easy 3]          accounting _for_ almost half of total ~income~ _revenue_
                                               + Online sales soared in the third quarter, …
```

**The session. (call)**

- All due flashcards come first. Then up to five sentences to listen to
  and type. One progress line counts both ("4/5").
- With no due cards, the session starts at the sentences. With no starred
  material at all, the screen says so and points to the input.
- The count next to the `practice` link is the number of due cards only.
- The owner can leave at any time. Every graded card is saved the moment
  it is graded.
- At the end the screen says "all done. come back tomorrow."

**Flashcards.**

- Only starred words and phrases are flashcards. **(owner approved)**
- A card enters the schedule the first time it is starred and is due
  right away. Starred again after the star was taken off, it continues
  from its remembered due time. **(call)**
- Front: the word or phrase. Back: meanings in English then Vietnamese,
  pronunciation with play button, an example. For an item made from a
  card, the back shows the original sentence. **(call)**
- Three answers: Forgot, Hard, Easy. **(owner asked for easy and hard;
  three buttons is a call)**
- Scheduling rules the builder must keep:
  1. Forgot: the card returns later in the same session, and its interval
     resets to one day.
  2. Easy: the interval grows by a multiplier, so well-known cards move to
     weeks and then months.
  3. Hard: the interval grows more slowly than Easy.
  4. A card is due when its due time is at or before now. No day-boundary
     or time zone logic.
- The due count in the top bar goes down as cards are answered.

**Listen and type.** Listening practice on the owner's own material.
**(owner)**

- **Where the sentences come from. (owner: own material only; call: the
  star decides)** The sentences of starred texts, and the example
  sentences of starred words. No new material is fetched or generated.
- **Which five. (call)** Picked at random, shortest first. Sentences
  longer than 25 words are skipped.
- **Voice. (owner)** tiny-voca, American accent, as in section 7. `slow`
  plays the same sentence at about 0.7 speed. Play and slow can be
  pressed any number of times.
- **Flow. (call)** The sentence plays by itself. The owner types, presses
  Enter to check, and presses Enter again for the next one. The sentence
  stays hidden until the check.
- **Checking. (call)** Word by word. Capital letters, punctuation, and
  extra spaces do not count. The result marks three things: words typed
  wrong (red, struck through), words missed (green, underlined), and the
  count "you heard N of M words". The correct sentence is shown under it.
- **No AI call.** The check is a text comparison in the browser.
- **Back into the loop. (call)** A missed word can be clicked. That opens
  its dictionary page, where it can be starred.
- **Nothing is stored. (call)** No score history, no schedule for
  sentences. If the owner wants progress over time, that is a later
  addition.

Rules found while testing the mockup. The builder keeps them:

- The key that grades the last flashcard (`1`, `2` or `3`) must not be
  typed into the answer box that appears next.
- Digits typed in the answer box or in the top input are not grades.
- The builder needs a key for "play again" that works while the cursor is
  in the answer box. Which key is left to the builder.

Known limits:

- One synthetic American voice. TOEIC and IELTS listening use several
  real accents. This trains spelling and catching words, not accents.
- tiny-voca may read rare words wrong (section 7). A sentence that sounds
  wrong makes an unfair check. The owner can go to the next one.
- In a place where sound is not possible, the owner leaves the session
  after the cards. Nothing is lost.

Shadowing (repeat aloud after the voice) is not in the first version. The
owner was shown it and chose listen and type only. It is noted in section
15.

### 8.5 Library

Everything that was looked up, and the owner's own notes.

```
Inbox            7     IELTS Writing  42 items         [ filter ] [+ new note]
IELTS Writing   42     ★ word    resilient                          due today
TOEIC Part 5    63     ★ phrase  account for                        in 3 days
Reading          9     ★ text    Online sales soared in the …  listen and type
[+ new collection]       note    Task 1: describing trends
// settings            ☆ word    mitigate
my level   [B1 v]
[export all (JSON)]
```

- One flat list of collections, each with an item count.
- A collection called "Inbox" always exists and cannot be deleted.
  Everything looked up lands there first. **(call)**
- A collection page lists its items, newest first, with a text filter.
- Each row has its star, which can be switched there. A starred word or
  phrase shows when it is due next. A starred text shows that it feeds
  "listen and type".
- Clicking a row opens its page: a word or phrase opens 8.2, a text opens
  8.3 with all marks, sections and cards and can be marked further, a
  note opens the note editor. **(call)**
- `+ new collection` asks for a name in place, then opens the new, empty
  collection. A collection can be renamed. **(call)**
- `+ new note` opens the note editor: a title line and a plain text box.
  It saves by itself. A note is the owner's own text, for grammar rules
  or tips from class. No formatting in the first version. A note has no
  star. **(call)**
- Four kinds of item: **word**, **phrase**, **text**, **note**. **(owner
  approved the kinds)** Word or phrase is decided by shape: one word is
  a word, several words are a phrase. It does not matter whether it was
  typed at Home or starred on a card. **(call)**
- Items can be moved between collections, edited ("my note", and the body
  of a note), and deleted after a confirmation. Deleting a starred word
  or phrase also deletes its place in the schedule; the confirmation says
  so. The mockup does not show move, rename or delete.
- Deleting a collection moves its items to Inbox. It never deletes them.
  **(call)**
- A word or phrase exists once in the whole app, compared in lowercase
  with outer spaces removed. The rule covers words and phrases together:
  the same text cannot exist as both. **(call)**
- The star on a card, for a phrase that already exists, does not create a
  second item. It stars the existing one. **(call)**
- A word or phrase made from the star on a card holds less than a full
  dictionary page: what the card had, and the sentence it came from.
  When the owner opens or looks up such an item, the page offers "get
  full page". That runs a normal lookup and replaces the content. The
  review state, the original sentence, and "my note" are kept. **(call)**
- **Settings sit at the bottom of the collection list. (call)** There is
  no settings page.
  - "My level": A2, B1, B2, or C1. It steers what the AI marks in blue.
    A new account starts at B1. **(owner: level setting; call: the
    starting value)**
  - "Export all": one button downloads everything as a JSON file:
    collections, items, and the review state of each card. This is the
    owner's own backup, on top of whatever the database host keeps.

### 8.6 Sign-in

One button. Any account other than the allowed one is refused.

## 9. Data

Four things are stored. Exact tables and columns are left to the builder.

- **Collection:** name, created time.
- **Item:** collection, kind (word, phrase, text, note), text (the word,
  the phrase, the pasted input, or the note title), content (the AI
  answer as returned, or the note body), source sentence (items made from a card only),
  "my note", whether it is starred, created and updated times.
- **Review state** for each word and phrase that was ever starred: due
  time, current interval, ease, count of reviews, count of times
  forgotten. It is kept when the star is taken off, and is not counted
  as due while the star is off.
- **Settings:** the owner's level.

For a text item, the content holds the text, the marks with their
explanations, whether each mark came from the owner or from `analyze`,
the analysis section once made (for one sentence: structure and grammar;
for a longer text: grammar by sentence), the better version and its
reasons once made, and the translation once made.

Only the current review state is stored. There is no log of each single
review. **(call)** A log would only serve statistics or a different
scheduling method, and neither is planned. Known limit: a log cannot be
rebuilt later for reviews that already happened.

"Listen and type" stores nothing.

## 10. Errors

- AI call fails, times out, or is declined: show what happened and a retry
  button. Nothing from the failed call is kept. What the page already
  held stays, and waiting marks stay waiting.
- Save fails: say so clearly. The result stays on screen so the owner can
  retry.
- Not signed in: pages redirect to sign-in, server endpoints answer with
  an error. No endpoint works without a session.

## 11. Checks the builder must leave behind

- A test for the scheduling rules in 8.4.
- A test for the rule in 8.1 that decides what opens, with the
  abbreviation, quote, and fragment cases listed there.
- A test for the word-by-word comparison in 8.4: a wrong word, a missed
  word, an extra word, and capitals and punctuation that must not count.
- A check by hand on a real phone, before slice 4 is called done: tap one
  word, long press and drag across several, swipe to scroll, tap
  `explain`. The mockup passed these only with touch simulated on a
  laptop.
- A test that every server endpoint refuses a request with no session.

## 12. Owner setup, outside the code

The owner does these once. The builder writes the steps down.

- Create an OpenRouter account, buy a small amount of credit (10 US
  dollars is enough to start), and create an API key with a credit limit
  on the key, so a bug cannot run up a large bill. For local work the key
  goes in `.env.local` as `OPENROUTER_API_KEY`; it is never pasted into
  chat or committed.
- Create the hosting project, the database, and the Google sign-in
  credentials, and enter the secrets as server variables.

## 13. Left to the builder

- Exact database tables, and whether to use a query library.
- Visual design details, within the rules in 8.0. The look to follow is
  the mockup at `docs/superpowers/mockups/index.html`. It needs internet,
  because it loads Ant Design from a CDN. The mockup is a picture of the
  intent, not code to reuse. Where the mockup and this document disagree,
  this document wins.
- What the mockup does not show: sign-in, the suggestions dropdown, move
  and delete of items, rename and delete of collections, error states,
  and tiny-voca (its play buttons use the browser voice).
- The multipliers and starting values of the schedule, within the rules
  in 8.4.
- The source of the word list. Its license must allow this use.
- The wording of the AI instructions and the exact answer schemas, within
  the fields listed in 8.2 and 8.3.
- The sign-in library.
- Which tiny-voca build to use (plain JavaScript or ONNX Runtime Web), and
  whether it runs in a background worker so the page does not freeze while
  a long sentence is made.

## 14. Build order

The first version is large, so it is built in slices. Each slice is usable
on its own. The app is useful for daily study after slice 2.

1. Sign-in, home, the page for a word, kept in Inbox by itself, the star.
2. Practice: flashcards.
3. The text page for one sentence: analysis and better version by
   themselves, blue marks with their cards. The level is B1 until slice
   6 adds the setting.
4. The text page: the owner's marks, Enter, the star on a card, the
   "marked" row.
5. `analyze`, `better version` and `translate` on demand for a longer
   text.
6. Library: collections, move, delete, the owner's own notes, the level
   setting, export.
7. Practice: listen and type, after the flashcards.

## 15. Later, in order

1. Writing practice: write your own sentence with a starred word, the AI
   corrects it. **(owner)**
2. Speaking practice. **(owner; the place in this list is a call)** The
   owner says a word or sentence aloud, the app writes down what it
   heard, and compares that with the target. Words that came out
   different are shown.
   - It uses Voz (`@desert-ant-labs/voz`, docs at
     https://desertant.com/docs/voz/). **(owner)** Voz is speech-to-text.
     It runs in the browser, on the owner's device. No audio leaves the
     device, and there is no API key and no cost per use.
   - Known limits, from the Voz docs: a 409MB download on first use,
     about 1.2GB of memory, needs WebGPU (tested on Chromium 135+ and
     Safari 26+). Expect it to be slow or unusable on a phone. The app
     loads Voz only when the owner opens speaking practice.
   - Known limit of the idea: Voz reports which words it heard. It does
     not score individual sounds. A slightly wrong pronunciation that is
     still understood passes. This is a check of "was I understood", not
     a pronunciation score.
   - Voz cannot read text aloud. Reading aloud stays with tiny-voca and
     the browser voice.
   - Shadowing belongs here: the app plays a sentence, the owner repeats
     it aloud, and Voz shows which words came out different. Better
     material for it is real audio the owner brings (exam listening
     tracks): Voz can transcribe a file and give a time for every word,
     so the app can replay it sentence by sentence. A small synthetic
     voice is a weak model for rhythm and intonation.
3. Answers that appear piece by piece, if waiting hurts.
4. Practice limited to one collection.
5. Folders inside collections, if the flat list starts to hurt.

## 16. Open points for the owner

These change what gets built or what it costs. Each has a default that
holds until the owner says otherwise.

1. **Depth of the sentence analysis.** Settled on 2026-12-14: Haiku
   5.5 for everything, through OpenRouter (section 7). Still open: the
   owner judges after slice 3 whether `analyze` and `better version` are
   deep enough. If not, raise effort for those two actions, or move them
   to a bigger model (for example Sonnet 5.5, roughly 15 US dollars a
   month more). Both are one-line changes in the model map.
2. **UK play button.** The owner wrote "use tiny-voca US plus browser
   voice US". Default reading: tiny-voca for US, the browser voice for
   UK, because tiny-voca has no British voice.
3. **Enter.** The owner wrote "after mark shouldn be enter start call
   api". Default reading: after marking, pressing Enter starts the AI
   call.
