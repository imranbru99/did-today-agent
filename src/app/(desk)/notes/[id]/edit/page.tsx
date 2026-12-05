import { notFound } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { NoteForm } from "@/components/forms";
import { activePeople, canEditNote, canViewNote, canWriteAllNotes } from "@/lib/access";
import { prisma } from "@/lib/db";
import { displayDay } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Edit note" };

export default async function EditNotePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const note = await prisma.didNote.findUnique({ where: { id } });
  if (!note || !canViewNote(user, note.userId)) notFound();
  if (!canEditNote(user, note.userId)) notFound();
  const assign = canWriteAllNotes(user);
  const people = assign ? await activePeople() : [];
  return (
    <>
      <PageIntro kicker="Edit" title={displayDay(note.didOn)} lede="Change the sentence, the place, or the day. The week count is filed again." />
      <NoteForm note={note} people={people} surface="desk" canAssign={assign} />
    </>
  );
}
