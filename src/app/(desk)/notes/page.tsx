import Link from "next/link";
import { Flash, NoteTable, PageIntro } from "@/components/bits";
import { seesAllNotes, visibleNotes } from "@/lib/access";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Notes" };

export default async function NotesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; saved?: string; error?: string }>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const q = one(query.q).trim();
  const notes = await prisma.didNote.findMany({
    where: visibleNotes(
      user,
      q
        ? { OR: [{ sentence: { contains: q } }, { place: { contains: q } }] }
        : {},
    ),
    include: { user: { select: { id: true, name: true, email: true } } },
    orderBy: [{ didOn: "desc" }],
  });
  return (
    <>
      <PageIntro kicker="Notes" title="Every sentence you can see" lede="Search by a word in the sentence or the place." />
      <Flash saved={query.saved} error={query.error} />
      <form className="filters" method="get">
        <label>
          Search
          <input name="q" defaultValue={q} placeholder="mailbox" />
        </label>
        <button className="btn" type="submit">
          Filter
        </button>
        <Link className="btn btn-ghost" href="/notes/new">
          New note
        </Link>
      </form>
      <NoteTable notes={notes} hrefBase="/notes" showPerson={seesAllNotes(user)} />
    </>
  );
}
