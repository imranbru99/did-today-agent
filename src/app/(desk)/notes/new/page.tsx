import { PageIntro } from "@/components/bits";
import { NoteForm } from "@/components/forms";
import { activePeople, canWriteAllNotes } from "@/lib/access";
import { requireUser } from "@/server/session";

export const metadata = { title: "New note" };

export default async function NewNotePage() {
  const user = await requireUser();
  const assign = canWriteAllNotes(user);
  const people = assign ? await activePeople() : [];
  return (
    <>
      <PageIntro
        kicker="New note"
        title="Write one thing the body did"
        lede="Pick the day, write the sentence, and name the place. Saving asks DID_COUNT to file that week."
      />
      <NoteForm people={people} surface="desk" canAssign={assign} />
    </>
  );
}
