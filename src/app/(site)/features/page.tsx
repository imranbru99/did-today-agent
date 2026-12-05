import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "Features",
  description: "Desk, shelf, places, week slips, CSV, journal, and an admin queue for DID_COUNT on Did Today.",
};

const features = [
  ["Today", "Write the sentence for the current day, or open the one already saved."],
  ["Notes", "Read and edit every sentence you are allowed to see. One note per person per day."],
  ["This week", "A seven-day board and the filed slip for Monday through Sunday."],
  ["Shelf", "Notes dated before the current week, including last week's sentence."],
  ["Places", "The same notes gathered by the place you typed, such as mailbox or stairwell."],
  ["Slips", "Every week DID_COUNT has filed, with the count and the line."],
  ["CSV", "Download your notes, or every note if your role may export the install."],
  ["Dark and light", "An apricot ground in the light theme and ink type that stays readable in the dark theme."],
  ["Journal", "Essays about writing one sentence and about how the week count is filed."],
  ["Office", "People, roles, jobs, audit, settings, messages, plans, and the media register."],
  ["didEnabled", "A flag on the install. Off means DID_COUNT skips. On means it files the count."],
  ["Staff limits", "Staff cannot edit roles and cannot delete users. The server actions enforce both limits."],
];

export default function FeaturesPage() {
  return (
    <div className="wrap" style={{ padding: "2rem 0" }}>
      <PageIntro
        kicker="Features"
        title="What the desk actually does"
        lede="A public site, a personal desk, and an office. No checkout, no uploads, and no live model."
      />
      <div className="grid-2">
        {features.map(([title, copy]) => (
          <article key={title} className="sheet">
            <h2>{title}</h2>
            <p>{copy}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
