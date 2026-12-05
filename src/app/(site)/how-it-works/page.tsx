import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";
import { didEnabled } from "@/lib/settings";

export const metadata: Metadata = {
  title: "How it works",
  description: "Write one sentence, name the place, and let DID_COUNT file how many notes are in the current week.",
};

export default async function HowPage() {
  const enabled = await didEnabled();
  return (
    <div className="wrap" style={{ padding: "2rem 0" }}>
      <PageIntro
        kicker="How it works"
        title="Sentence, place, then the week"
        lede="Four steps. None of them rate the body. The last step writes a count of notes."
      />
      <ol className="stack">
        <li className="sheet">
          <h2>1. Pick the day</h2>
          <p>A note belongs to a calendar day, and that day cannot be in the future. One person keeps one note per day.</p>
        </li>
        <li className="sheet">
          <h2>2. Write one sentence</h2>
          <p>
            Say the thing the body did. “I walked to the stop and stood until the bus arrived.” End with a period. The
            desk stores the words you typed.
          </p>
        </li>
        <li className="sheet">
          <h2>3. Name the place</h2>
          <p>A short place such as bus stop, stairwell, or mailbox. It is context, not a category the desk scores.</p>
        </li>
        <li className="sheet">
          <h2>4. DID_COUNT files the week</h2>
          <p>
            The job looks at Monday through Sunday for that person and writes how many notes it finds. Right now
            didEnabled is {enabled ? "on, so due jobs file the count" : "off, so due jobs skip and leave the slip unfiled"}.
          </p>
        </li>
      </ol>
    </div>
  );
}
