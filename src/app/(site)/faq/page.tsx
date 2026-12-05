import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers about sentences, the week count, didEnabled, staff limits, and what Did Today does not do.",
};

const faqs = [
  {
    q: "What belongs in a note?",
    a: "One sentence about something the body did, plus a short place. Carried the groceries and walked to the stop are both ordinary notes.",
  },
  {
    q: "What does DID_COUNT file?",
    a: "The number of notes dated inside the current week, Monday through Sunday. The line reads “4 notes this week” when four notes fall in that window.",
  },
  {
    q: "Does last week change this week’s count?",
    a: "No. Last week’s note stays on the shelf. A separate slip can file last week’s own count, and that slip does not rewrite the current week.",
  },
  {
    q: "What is didEnabled?",
    a: "An install flag. When it is off, DID_COUNT skips and does not write a slip. When it is on, the job files the count.",
  },
  {
    q: "Can I keep two notes on one day?",
    a: "No. Each person has one note per calendar day. Edit the sentence if the day should say something else.",
  },
  {
    q: "Does the desk score a body?",
    a: "No. There is no scale, no rank, and no target. The only number is how many notes are in the week.",
  },
  {
    q: "What can staff change?",
    a: "Staff can work the desk, the journal, and the job queue. Staff cannot edit roles and cannot delete users. Server actions reject both.",
  },
  {
    q: "How do I get my notes out?",
    a: "The CSV page downloads your sentences, places, week starts, and filed lines. An admin or staff member with export permission can download every note.",
  },
  {
    q: "Is there a checkout?",
    a: "No. Plans on the public site describe the desk. This install does not take payment.",
  },
];

export default function FaqPage() {
  return (
    <div className="wrap" style={{ padding: "2rem 0" }}>
      <PageIntro kicker="FAQ" title="Plain answers" lede="The desk is small on purpose. These are the questions people ask first." />
      <div className="stack">
        {faqs.map((item) => (
          <article key={item.q} className="sheet">
            <h2>{item.q}</h2>
            <p>{item.a}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
