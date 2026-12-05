import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";
import { addDays, displayDay, todayKey, weekEndKey, weekStartKey } from "@/lib/format";
import { didEnabled } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Week count",
  description: "DID_COUNT files how many notes fall between Monday and Sunday. Last week stays on the shelf.",
};

export default async function WeekCountPage() {
  const today = todayKey();
  const start = weekStartKey(today);
  const end = weekEndKey(start);
  const lastStart = addDays(start, -7);
  const lastEnd = weekEndKey(lastStart);
  const enabled = await didEnabled();

  return (
    <div className="wrap" style={{ padding: "2rem 0" }}>
      <PageIntro
        kicker="DID_COUNT"
        title="How many notes are in this week"
        lede="The job files a count. It does not score a body. Notes outside the Monday-to-Sunday window stay on the shelf."
      />
      <div className="grid-2">
        <article className="slip-card">
          <p className="kicker">Current week</p>
          <h2>
            {displayDay(start)} through {displayDay(end)}
          </h2>
          <p>
            Today is {displayDay(today)}. A note dated inside this window is part of the filed count. Four notes in
            the window file as “4 notes this week.”
          </p>
          <p className="muted">didEnabled is {enabled ? "on" : "off"} on this install.</p>
        </article>
        <article className="sheet">
          <p className="kicker">Last week</p>
          <h2>
            {displayDay(lastStart)} through {displayDay(lastEnd)}
          </h2>
          <p>
            A note from last week is real and remains readable on the shelf. DID_COUNT for the current week does not
            include it. A separate job can file last week’s own count.
          </p>
        </article>
      </div>
      <div className="prose" style={{ maxWidth: "42rem", marginTop: "1.2rem" }}>
        <p>
          When didEnabled is off, the job finishes as skipped. No slip is written, and a slip that was already filed
          is left as it was. When the flag is on, the job counts matching notes and stores the line on a week slip.
          An in-app notice is created when the person has asked for one.
        </p>
        <p>
          You can run the queue from the office with the admin button, or from the project with npm run jobs. Both
          call the same handler.
        </p>
      </div>
    </div>
  );
}
