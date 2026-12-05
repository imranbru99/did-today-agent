import { NoteTable, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { displayDay, todayKey, weekStartKey } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Shelf" };

export default async function ShelfPage() {
  const user = await requireUser();
  const start = weekStartKey(todayKey());
  const notes = await prisma.didNote.findMany({
    where: { userId: user.id, didOn: { lt: start } },
    orderBy: { didOn: "desc" },
    include: { user: { select: { id: true, name: true, email: true } } },
  });
  return (
    <>
      <PageIntro
        kicker="Shelf"
        title="Before this week"
        lede={`Notes dated before ${displayDay(start)} stay here. They do not enter the current DID_COUNT.`}
      />
      <NoteTable notes={notes} hrefBase="/notes" />
    </>
  );
}
