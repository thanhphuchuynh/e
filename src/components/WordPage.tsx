"use client";

import type { CSSProperties, ReactNode } from "react";
import { Tooltip } from "antd";
import type { WordAnswer } from "@/lib/word";
import { PlayButton } from "./PlayButton";
import { MyNote } from "./MyNote";

// Each line rises in turn; `n` counts lines down the page.
function Line({ n, children, style }: { n: number; children: ReactNode; style?: CSSProperties }) {
  return <div className="rise" style={{ "--i": n, ...style } as CSSProperties}>{children}</div>;
}

const Label = ({ children }: { children: string }) => <div className="lbl" style={{ marginTop: 14 }}>{`// ${children}`}</div>;

export function WordPage({ itemId, word, myNote }: { itemId: string; word: WordAnswer; myNote: string }) {
  let n = 0;
  const pos = [...new Set(word.meanings.map((m) => m.pos))].join(", ");
  return (
    <div className="cols">
      <section>
        <h1 className="print" style={{ fontSize: 34, fontWeight: 700, margin: 0, lineHeight: 1.2, "--i": 0 } as CSSProperties}>
          {word.headword}
        </h1>
        <Line n={++n}><span className="dim">{[pos, word.level, word.register].filter(Boolean).join(" · ")}</span></Line>
        <Line n={++n}>
          <span style={{ color: "var(--k-type)" }}>{word.stress}</span>
          {"  "}<span className="dim">UK</span> {word.ipaUK} <PlayButton text={word.headword} accent="uk" />
          {"  "}<span className="dim">US</span> {word.ipaUS} <PlayButton text={word.headword} accent="us" />
        </Line>
        {word.origin && <Line n={++n}><span className="lbl">{"// origin "}</span>{word.origin}</Line>}
        {word.meanings.map((m, i) => (
          <Line n={++n} key={i} style={{ display: "grid", gridTemplateColumns: "3ch 1fr", marginTop: 12 }}>
            <span className="dim">{i + 1}</span>
            <div>
              <div><span className="dim">({m.pos})</span> {m.en}</div>
              <div className="vi">{m.vi}</div>
              {m.examples.map((ex, j) => <div key={j}><span className="dim">› </span>{ex}</div>)}
            </div>
          </Line>
        ))}
        {word.usage.length > 0 && (
          <Line n={++n}>
            <Label>usage</Label>
            {word.usage.map((u, i) => (
              <div key={i} style={{ paddingLeft: "3ch", marginTop: 4 }}>
                <div>{u.en}</div>
                <div className="vi">{u.vi}</div>
              </div>
            ))}
          </Line>
        )}
      </section>
      <section>
        {word.synonyms.length > 0 && (
          <Line n={++n}>
            <Label>synonyms</Label>
            {word.synonyms.map((s) => (
              <Tooltip key={s.word} title={<><div>{s.en}</div><div className="vi">{s.vi}</div></>}>
                <span className="chip" tabIndex={0}>{s.word}</span>
              </Tooltip>
            ))}
          </Line>
        )}
        {word.antonyms.length > 0 && <Line n={++n}><Label>antonyms</Label>{word.antonyms.map((a) => <span className="chip" key={a}>{a}</span>)}</Line>}
        {word.collocations.length > 0 && <Line n={++n}><Label>collocations</Label>{word.collocations.map((c) => <span className="chip" key={c}>{c}</span>)}</Line>}
        {word.wordFamily.length > 0 && (
          <Line n={++n}>
            <Label>word family</Label>
            {word.wordFamily.map((f) => <span className="chip" key={f.word + f.pos}>{f.word} <span className="dim">({f.pos})</span></span>)}
          </Line>
        )}
        <Line n={++n} style={{ marginTop: 18 }}><MyNote itemId={itemId} initial={myNote} /></Line>
      </section>
    </div>
  );
}
