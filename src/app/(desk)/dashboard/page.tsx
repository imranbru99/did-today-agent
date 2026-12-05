import Link from "next/link";
import { CountChip, Flash, PageIntro, PlaceTag } from "@/components/bits";
import { prisma } from "@/lib/db";
import { addDays, displayDay, todayKey, weekEndKey, weekStartKey } from "@/lib/format";
import { didEnabled } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  const today = todayKey();
  const start = weekStartKey(today);
  const end = weekEndKey(start);
  const [enabled, notes, slip, todayNote, lastCount] = await Promise.all([
    didEnabled(),
    prisma.didNote.findMany({
      where: { userId: user.id, didOn: { gte: start, lte: end } },
      orderBy: { didOn: "asc" },
    }),
    prisma.weekSlip.findUnique({ where: { userId_weekKey: { userId: user.id, weekKey: start } } }),
    prisma.didNote.findUnique({ where: { userId_didOn: { userId: user.id, didOn: today } } }),
    prisma.didNote.count({
      where: { userId: user.id, didOn: { gte: addDays(start, -7), lte: addDays(start, -1) } },
    }),
  ]);

  return (
    <>
      <PageIntro
        kicker={user.name}
        title="What the week holds"
        lede={`${displayDay(start)} through ${displayDay(end)}. DID_COUNT files the notes in this window.`}
      />
      <Flash saved={query.saved} />
      <div className="stats">
        <div className="stat">
          <span className="muted">Filed count</span>
          {slip?.filed ? <CountChip count={slip.didCount} /> : <b>Not filed</b>}
        </div>
        <div className="stat">
          <span className="muted">Notes this week</span>
          <b>{notes.length}</b>
        </div>
        <div className="stat">
          <span className="muted">On the shelf last week</span>
          <b>{lastCount}</b>
        </div>
        <div className="stat">
          <span className="muted">didEnabled</span>
          <b>{enabled ? "On" : "Off"}</b>
        </div>
      </div>
      <p>
        {todayNote ? (
          <Link className="btn" href={`/notes/${todayNote.id}`}>
            Open today’s sentence
          </Link>
        ) : (
          <Link className="btn" href="/today">
            Write today’s sentence
          </Link>
        )}
      </p>
      <div className="stack">
        {notes.map((note) => (
          <article key={note.id} className="sheet">
            <p className="kicker">{displayDay(note.didOn)}</p>
            <p className="quote">{note.sentence}</p>
            <PlaceTag place={note.place} />
          </article>
        ))}
        {!notes.length ? <p>No notes in this week yet.</p> : null}
      </div>
    </>
  );
}
