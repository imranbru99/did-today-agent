import Link from "next/link";
import { PageIntro, PlaceTag } from "@/components/bits";
import { prisma } from "@/lib/db";
import { displayDay } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Places" };

export default async function PlacesPage() {
  const user = await requireUser();
  const notes = await prisma.didNote.findMany({
    where: { userId: user.id },
    orderBy: [{ place: "asc" }, { didOn: "desc" }],
  });
  const groups = new Map<string, typeof notes>();
  for (const note of notes) {
    const list = groups.get(note.place) || [];
    list.push(note);
    groups.set(note.place, list);
  }
  return (
    <>
      <PageIntro
        kicker="Places"
        title="Where it happened"
        lede="Places are words you typed. The desk groups notes by that spelling. It does not score a place."
      />
      <div className="stack">
        {[...groups.entries()].map(([place, rows]) => (
          <article key={place} className="sheet">
            <h2>
              <PlaceTag place={place} /> <span className="muted">{rows.length}</span>
            </h2>
            <ul>
              {rows.map((note) => (
                <li key={note.id}>
                  <Link href={`/notes/${note.id}`}>
                    {displayDay(note.didOn)} — {note.sentence}
                  </Link>
                </li>
              ))}
            </ul>
          </article>
        ))}
        {!notes.length ? <p>No places yet.</p> : null}
      </div>
    </>
  );
}
