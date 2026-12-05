import { PageIntro } from "@/components/bits";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Office CSV" };

export default async function AdminExportPage() {
  await requirePermission("export.notes");
  return (
    <>
      <PageIntro
        kicker="CSV"
        title="Every note on the install"
        lede="Columns are person, email, day, sentence, place, week start, week count, and week line."
      />
      <a className="btn" href="/api/notes/export?scope=all">
        Download every note
      </a>
    </>
  );
}
