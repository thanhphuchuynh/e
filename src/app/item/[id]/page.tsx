import Link from "next/link";
import { neonDb } from "@/lib/db";
import { getItem } from "@/lib/items";
import type { WordAnswer } from "@/lib/word";
import { TopBar } from "@/components/TopBar";
import { BottomBar } from "@/components/BottomBar";
import { WordPage } from "@/components/WordPage";

export default async function ItemPage({ params }: PageProps<"/item/[id]">) {
  const { id } = await params;
  const item = await getItem(neonDb(), id);
  return (
    <div className="frame">
      <TopBar />
      <main className="content">
        {item
          ? <WordPage key={item.id} itemId={item.id} word={item.content as WordAnswer} myNote={item.myNote} />
          : <p>not found. <Link href="/">home</Link></p>}
      </main>
      {item ? <BottomBar left={item.kind} itemId={item.id} starred={item.starred} /> : <footer />}
    </div>
  );
}
