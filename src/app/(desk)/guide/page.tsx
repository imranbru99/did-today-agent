import { PageIntro } from "@/components/bits";
import { didEnabled, publicBrand } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Guide" };

export default async function GuidePage() {
  const [user, brand, enabled] = await Promise.all([requireUser(), publicBrand(), didEnabled()]);
  return (
    <>
      <PageIntro
        kicker={brand.deskName}
        title="How to use your desk"
        lede={`${user.name}, this is the short guide for ${brand.companyName}.`}
      />
      <div className="prose" style={{ maxWidth: "42rem" }}>
        <p>
          Open Today and write one sentence about something the body did. Name the place in a few words, such as bus
          stop or stairwell. Save. The day cannot be in the future, and you keep one note per day.
        </p>
        <p>
          This week shows Monday through Sunday. The shelf holds anything older, including last week. Places gathers
          the same notes by the place spelling you used. Slips lists the counts DID_COUNT has filed.
        </p>
        <p>
          didEnabled is {enabled ? "on" : "off"}. When it is on, saving a note files the week count. When it is off,
          the job is skipped and the slip stays as it was. An admin changes the flag under office settings. The office
          button and npm run jobs both process the queue.
        </p>
        <p>
          Notices arrive when a week is filed, if you leave that preference on. CSV downloads your rows. Staff can
          help in the office. Staff cannot edit roles and cannot delete users.
        </p>
        <p>Did Today does not score a body. The filed line is only how many notes are in the week.</p>
      </div>
    </>
  );
}
