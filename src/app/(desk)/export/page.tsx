import { PageIntro } from "@/components/bits";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata = { title: "CSV" };

export default async function ExportPage() {
  const user = await requireUser();
  const all = can(user, "export.notes");
  return (
    <>
      <PageIntro
        kicker="CSV"
        title="Take the sentences with you"
        lede="The file includes the day, the sentence, the place, the week start, and the filed count when a slip exists."
      />
      <div className="actions">
        <a className="btn" href="/api/notes/export?scope=own">
          Download my notes
        </a>
        {all ? (
          <a className="btn btn-ghost" href="/api/notes/export?scope=all">
            Download every note
          </a>
        ) : (
          <p className="muted">A full export stays with roles that hold export.notes.</p>
        )}
      </div>
    </>
  );
}
