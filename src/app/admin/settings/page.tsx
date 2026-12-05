import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { saveSettings } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Settings" };

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requirePermission("settings.write");
  const query = await searchParams;
  const rows = await prisma.setting.findMany();
  const map = new Map(rows.map((row) => [row.key, row.value]));
  return (
    <>
      <PageIntro
        kicker="Settings"
        title="Install flags"
        lede="didEnabled controls whether DID_COUNT files a week count or skips. Notes can still be written while it is off."
      />
      <Flash saved={query.saved} error={query.error} />
      <form className="fields" action={saveSettings}>
        <label>
          Company name
          <input name="companyName" defaultValue={map.get("companyName") || "Did Today"} />
        </label>
        <label>
          Support email
          <input name="supportEmail" type="email" defaultValue={map.get("supportEmail") || "desk@didtoday.test"} />
        </label>
        <label>
          Desk name
          <input name="deskName" defaultValue={map.get("deskName") || "Apricot desk"} />
        </label>
        <label className="check">
          <input type="checkbox" name="didEnabled" defaultChecked={(map.get("didEnabled") || "true") === "true"} />
          didEnabled — file week counts
        </label>
        <button className="btn" type="submit">
          Save settings
        </button>
      </form>
    </>
  );
}
