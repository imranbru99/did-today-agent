import Link from "next/link";
import { CountChip, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { displayDay, todayKey, weekdayName, weekDays, weekEndKey, weekStartKey } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "This week" };

export default async function WeekPage() {
  const user = await requireUser();
  const start = weekStartKey(todayKey());
  const days = weekDays(start);
  const notes = await prisma.didNote.findMany({
    where: { userId: user.id, didOn: { gte: start, lte: weekEndKey(start) } },
  });
  const byDay = new Map(notes.map((note) => [note.didOn, note]));
  const slip = await prisma.weekSlip.findUnique({ where: { userId_weekKey: { userId: user.id, weekKey: start } } });
  return (
    <>
      <PageIntro
        kicker="This week"
        title={`${displayDay(start)} to ${displayDay(weekEndKey(start))}`}
        lede="Each cell is one day. DID_COUNT files how many of them have a sentence."
      />
      <article className="slip-card">
        <p className="kicker">Filed slip</p>
        {slip?.filed ? (
          <>
            <CountChip count={slip.didCount} />
            <p>{slip.line}</p>
          </>
        ) : (
          <p>Not filed yet. A skip leaves this slip empty.</p>
        )}
      </article>
      <div className="day-board">
        {days.map((day) => {
          const note = byDay.get(day);
          return (
            <article key={day} className={note ? "day-card" : "day-card empty"}>
              <p className="kicker">{weekdayName(day)}</p>
              {note ? (
                <Link href={`/notes/${note.id}`}>{note.sentence}</Link>
              ) : (
                <p>No note</p>
              )}
            </article>
          );
        })}
      </div>
    </>
  );
}
