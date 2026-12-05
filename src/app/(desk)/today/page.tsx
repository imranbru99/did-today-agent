import Link from "next/link";
import { PageIntro, PlaceTag } from "@/components/bits";
import { NoteForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { displayDay, todayKey } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Today" };

export default async function TodayPage() {
  const user = await requireUser();
  const today = todayKey();
  const note = await prisma.didNote.findUnique({ where: { userId_didOn: { userId: user.id, didOn: today } } });
  return (
    <>
      <PageIntro
        kicker={displayDay(today)}
        title="What did the body do today?"
        lede="One sentence. A place. The week count updates when didEnabled is on."
      />
      {note ? (
        <article className="sheet">
          <p className="quote">{note.sentence}</p>
          <p>
            <PlaceTag place={note.place} />
          </p>
          <Link className="btn" href={`/notes/${note.id}/edit`}>
            Edit today’s note
          </Link>
        </article>
      ) : (
        <NoteForm people={[]} surface="desk" canAssign={false} />
      )}
    </>
  );
}
