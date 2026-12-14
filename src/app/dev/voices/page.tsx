import { PlayButton } from "@/components/PlayButton";

// For the owner to judge the US voice (spec section 7).
const WORDS = [
  "resilient", "mitigate", "procurement", "entrepreneur", "thorough", "colleague", "schedule", "itinerary", "reimbursement", "negotiate",
  "accommodate", "acquisition", "allocate", "ambiguous", "analysis", "anticipate", "approximately", "beneficial", "budget", "candidate",
  "comprehensive", "conference", "consequently", "contractor", "deadline", "delegate", "determine", "efficient", "eligible", "emphasize",
  "evaluate", "facilitate", "fluctuate", "inventory", "invoice", "liability", "logistics", "merchandise", "objective", "phenomenon",
  "preliminary", "priority", "questionnaire", "recruit", "renovation", "significant", "subsidiary", "sustainable", "vulnerable", "warehouse",
];

export default function Voices() {
  return (
    <main style={{ padding: 20 }}>
      <div className="lbl">{"// US voice (tiny-voca M2): normal, then slow"}</div>
      <ul style={{ listStyle: "none", padding: 0, columns: "16rem" }}>
        {WORDS.map((w) => (
          <li key={w}>{w} <PlayButton text={w} accent="us" /> <PlayButton text={w} accent="us" rate={0.7} /></li>
        ))}
      </ul>
    </main>
  );
}
