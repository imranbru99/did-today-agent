import { Flash, PageIntro } from "@/components/bits";
import { savePreferences } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Preferences" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  return (
    <>
      <PageIntro
        kicker="Preferences"
        title="Notices for filed weeks"
        lede="This choice is yours. The install flag didEnabled is changed by an admin, not from this page."
      />
      <Flash saved={query.saved} />
      <form className="fields" action={savePreferences}>
        <label className="check">
          <input type="checkbox" name="notifyOnCount" defaultChecked={user.notifyOnCount} />
          Tell me in the desk when DID_COUNT files a week
        </label>
        <button className="btn" type="submit">
          Save preference
        </button>
      </form>
    </>
  );
}
