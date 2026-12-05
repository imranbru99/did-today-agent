import Link from "next/link";
import { Flash, NoteTable, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All notes" };

export default async function AdminNotesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; saved?: string }>;
}) {
  await requirePermission("notes.read.all");
  const query = await searchParams;
  const q = one(query.q).trim();
  const notes = await prisma.didNote.findMany({
    where: q ? { OR: [{ sentence: { contains: q } }, { place: { contains: q } }, { user: { name: { contains: q } } }] } : {},
    include: { user: { select: { id: true, name: true, email: true } } },
    orderBy: [{ didOn: "desc" }],
  });
  return (
    <>
      <PageIntro kicker="Notes" title="Every sentence on the install" lede="Search by sentence, place, or name." />
      <Flash saved={query.saved} />
      <form className="filters" method="get">
        <label>
          Search
          <input name="q" defaultValue={q} />
        </label>
        <button className="btn" type="submit">
          Filter
        </button>
        <Link className="btn btn-ghost" href="/admin/notes/new">
          New note
        </Link>
      </form>
      <NoteTable notes={notes} hrefBase="/admin/notes" showPerson />
    </>
  );
}
