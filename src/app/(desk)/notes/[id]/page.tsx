import Link from "next/link";
import { notFound } from "next/navigation";
import { CountChip, Flash, PageIntro, PlaceTag } from "@/components/bits";
import { canEditNote, canViewNote } from "@/lib/access";
import { prisma } from "@/lib/db";
import { displayDay, weekStartKey } from "@/lib/format";
import { deleteNote } from "@/server/note-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Note" };

export default async function NoteDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const note = await prisma.didNote.findUnique({
    where: { id },
    include: { user: { select: { id: true, name: true, email: true } } },
  });
  if (!note || !canViewNote(user, note.userId)) notFound();
  const weekKey = weekStartKey(note.didOn);
  const slip = await prisma.weekSlip.findUnique({ where: { userId_weekKey: { userId: note.userId, weekKey } } });
  return (
    <>
      <PageIntro kicker={displayDay(note.didOn)} title={note.sentence} lede={`${note.user.name} · ${note.place}`} />
      <Flash saved={query.saved} error={query.error} />
      <p>
        <PlaceTag place={note.place} />
      </p>
      <article className="slip-card">
        <p className="kicker">Week of {displayDay(weekKey)}</p>
        {slip?.filed ? (
          <>
            <CountChip count={slip.didCount} />
            <p>{slip.line}</p>
          </>
        ) : (
          <p>DID_COUNT has not filed this week yet.</p>
        )}
      </article>
      {canEditNote(user, note.userId) ? (
        <div className="actions">
          <Link className="btn" href={`/notes/${note.id}/edit`}>
            Edit
          </Link>
          <form action={deleteNote}>
            <input type="hidden" name="id" value={note.id} />
            <input type="hidden" name="surface" value="desk" />
            <label className="check">
              <input type="checkbox" name="confirm" />
              Confirm removal
            </label>
            <button className="btn btn-ghost" type="submit">
              Remove note
            </button>
          </form>
        </div>
      ) : null}
    </>
  );
}
