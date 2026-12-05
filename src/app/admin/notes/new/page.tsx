import { PageIntro } from "@/components/bits";
import { NoteForm } from "@/components/forms";
import { activePeople } from "@/lib/access";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New office note" };

export default async function AdminNewNotePage() {
  await requirePermission("notes.write.all");
  const people = await activePeople();
  return (
    <>
      <PageIntro kicker="Notes" title="Add a sentence for someone" lede="The day, the sentence, and the place. DID_COUNT files that person's week." />
      <NoteForm people={people} surface="admin" canAssign />
    </>
  );
}
