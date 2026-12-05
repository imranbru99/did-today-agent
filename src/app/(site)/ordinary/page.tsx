import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "Ordinary days",
  description: "Examples of ordinary notes Did Today keeps, and why a note from last week is not in this week's count.",
};

const days = [
  {
    when: "This week",
    sentence: "I carried the groceries from the car to the kitchen counter.",
    place: "kitchen steps",
    counts: "Counts in the current week.",
  },
  {
    when: "This week",
    sentence: "I walked to the stop and stood until the bus arrived.",
    place: "bus stop",
    counts: "Counts in the current week.",
  },
  {
    when: "This week",
    sentence: "I climbed the stairs with the laundry basket in both hands.",
    place: "stairwell",
    counts: "Counts in the current week.",
  },
  {
    when: "This week",
    sentence: "I reached the mailbox and brought the letters inside.",
    place: "mailbox",
    counts: "Counts in the current week. The filed line is 4 notes this week.",
  },
  {
    when: "Last week",
    sentence: "I opened the gate and walked the dog to the corner.",
    place: "corner gate",
    counts: "Stays on the shelf. It does not raise this week's filed count.",
  },
];

export default function OrdinaryPage() {
  return (
    <div className="wrap" style={{ padding: "2rem 0" }}>
      <PageIntro
        kicker="Ordinary days"
        title="Five sentences, one count"
        lede="These are the kinds of notes the desk is for. Four sit in the current week. One sits in the week before."
      />
      <div className="stack">
        {days.map((day) => (
          <article key={day.sentence} className="sheet">
            <p className="kicker">{day.when}</p>
            <p className="quote">{day.sentence}</p>
            <p>
              Place: {day.place}. {day.counts}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
