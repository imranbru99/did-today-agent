import Link from "next/link";
import { notFound } from "next/navigation";
import { CountChip, Flash, PageIntro, PlaceTag } from "@/components/bits";
import { prisma } from "@/lib/db";
import { displayDay, weekStartKey } from "@/lib/format";
import { deleteNote } from "@/server/note-actions";
import { can, requirePermission } from "@/server/session";

export const metadata = { title: "Office note" };

export default async function AdminNotePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const actor = await requirePermission("notes.read.all");
  const { id } = await params;
  const query = await searchParams;
  const note = await prisma.didNote.findUnique({
    where: { id },
    include: { user: { select: { name: true, email: true } } },
  });
  if (!note) notFound();
  const weekKey = weekStartKey(note.didOn);
  const slip = await prisma.weekSlip.findUnique({
    where: { userId_weekKey: { userId: note.userId, weekKey } },
  });
  return (
    <>
      <PageIntro kicker={note.user.name} title={note.sentence} lede={`${displayDay(note.didOn)} · ${note.user.email}`} />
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
          <p>This week is not filed.</p>
        )}
      </article>
      {can(actor, "notes.write.all") ? (
        <div className="actions">
          <Link className="btn" href={`/admin/notes/${note.id}/edit`}>
            Edit
          </Link>
          <form action={deleteNote}>
            <input type="hidden" name="id" value={note.id} />
            <input type="hidden" name="surface" value="admin" />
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
