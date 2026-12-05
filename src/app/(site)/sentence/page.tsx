import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "The sentence",
  description: "How to write the one sentence Did Today keeps: something the body did, in ordinary words.",
};

const examples = [
  { sentence: "I carried the groceries from the car to the kitchen counter.", place: "kitchen steps" },
  { sentence: "I walked to the stop and stood until the bus arrived.", place: "bus stop" },
  { sentence: "I climbed the stairs with the laundry basket in both hands.", place: "stairwell" },
  { sentence: "I reached the mailbox and brought the letters inside.", place: "mailbox" },
];

export default function SentencePage() {
  return (
    <div className="wrap" style={{ padding: "2rem 0" }}>
      <PageIntro
        kicker="Sentence"
        title="Say the thing, then stop"
        lede="A note is one sentence. It names an action the body completed. It does not grade the day."
      />
      <div className="prose" style={{ maxWidth: "42rem" }}>
        <p>
          Write in the first person if that feels natural, or in a plain past tense. Include the object or the
          destination when it helps a future reader remember the day. “I opened the gate and walked the dog to the
          corner” is a complete note. “Good” is not.
        </p>
        <p>
          The desk asks for at least four words and a closing period, and it keeps the sentence under 240 characters.
          One day holds one note. If the sentence should change, edit that day instead of adding a second line.
        </p>
        <p>
          Did Today does not score a body. There is no scale beside the sentence, and the week slip never turns the
          words into points. DID_COUNT only counts how many notes exist inside the week.
        </p>
      </div>
      <div className="stack" style={{ marginTop: "1.2rem" }}>
        {examples.map((example) => (
          <article key={example.place} className="sheet">
            <p className="quote">{example.sentence}</p>
            <p className="muted">Place: {example.place}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
