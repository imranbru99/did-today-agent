import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "About",
  description: "Did Today is an apricot desk for one ordinary sentence about something the body did, plus a weekly note count.",
};

export default function AboutPage() {
  return (
    <div className="wrap" style={{ padding: "2rem 0" }}>
      <PageIntro
        kicker="About"
        title="A desk for ordinary effort"
        lede="Did Today started as a place to write one true sentence at the end of the day, without turning the body into a number."
      />
      <div className="prose" style={{ maxWidth: "42rem" }}>
        <p>
          The apricot ground is the paper. The ink is the sentence. A person writes what the body did: carried the
          groceries up the front steps, walked to the stop, stood at the sink and washed the plates. The sentence is
          the record. The place is a few words for where it happened.
        </p>
        <p>
          DID_COUNT is the only number the desk files. It counts how many notes fall inside the current week, Monday
          through Sunday. Four notes this week file as “4 notes this week.” A note from last week remains on the shelf.
          It is still a note. It is not part of this week’s count.
        </p>
        <p>
          The flag didEnabled decides whether that filing runs. When the flag is off, notes can still be written, and
          the job records a skip instead of a count. When the flag is on, the slip stores the number and the line.
        </p>
        <p>
          Staff can help with the desk, the journal, and the job queue. Staff cannot edit roles and cannot delete
          users. Those two actions stay with an admin, and the server actions refuse them even if a form is altered.
        </p>
        <p>
          Did Today does not score a body. It does not rank days. It does not tell anyone what they should have done.
          It keeps the sentence, the place, and the count of notes in the week.
        </p>
      </div>
    </div>
  );
}
