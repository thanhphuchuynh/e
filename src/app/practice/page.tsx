import { connection } from "next/server";
import { neonDb } from "@/lib/db";
import { dueCards } from "@/lib/reviews";
import type { WordAnswer } from "@/lib/word";
import { TopBar } from "@/components/TopBar";
import { Flashcards, type Card } from "@/components/Flashcards";

export default async function Practice() {
  await connection(); // due cards change every request; never prerender
  const items = await dueCards(neonDb(), new Date());
  const cards: Card[] = items.map((i) => ({ id: i.id, text: i.text, word: i.kind === "word" || i.kind === "phrase" ? (i.content as WordAnswer) : null }));
  return (
    <div className="frame">
      <TopBar />
      <main className="content"><Flashcards cards={cards} /></main>
      <footer />
    </div>
  );
}
