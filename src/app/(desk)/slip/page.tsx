import { CountChip, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { displayDay, formatStamp } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Slips" };

export default async function SlipPage() {
  const user = await requireUser();
  const slips = await prisma.weekSlip.findMany({
    where: { userId: user.id },
    orderBy: { weekKey: "desc" },
  });
  return (
    <>
      <PageIntro
        kicker="Slips"
        title="Filed week counts"
        lede="Each slip is what DID_COUNT wrote for one Monday-to-Sunday window. A skipped job does not appear here."
      />
      <div className="stack">
        {slips.map((slip) => (
          <article key={slip.id} className="slip-card">
            <p className="kicker">Week of {displayDay(slip.weekKey)}</p>
            <CountChip count={slip.didCount} />
            <p>{slip.line}</p>
            <p className="muted">Filed {formatStamp(slip.filedAt)}</p>
          </article>
        ))}
        {!slips.length ? <p>No week has been filed yet.</p> : null}
      </div>
    </>
  );
}
