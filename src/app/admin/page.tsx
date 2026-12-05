import Link from "next/link";
import { CountChip, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { displayDay } from "@/lib/format";
import { didEnabled } from "@/lib/settings";
import { processJobs } from "@/server/admin-actions";
import { can, requireDesk } from "@/server/session";

export const metadata = { title: "Office" };

export default async function AdminHomePage() {
  const user = await requireDesk();
  const [enabled, people, notes, slips, pending, messages] = await Promise.all([
    didEnabled(),
    prisma.user.count(),
    prisma.didNote.count(),
    prisma.weekSlip.findMany({
      include: { user: { select: { name: true } } },
      orderBy: { filedAt: "desc" },
      take: 6,
    }),
    prisma.job.count({ where: { status: "pending" } }),
    prisma.contactMessage.count(),
  ]);
  return (
    <>
      <PageIntro
        kicker="Office"
        title="The apricot desk"
        lede="Counts, people, and the DID_COUNT queue. Staff cannot edit roles and cannot delete users."
      />
      <div className="stats">
        <div className="stat">
          <span className="muted">People</span>
          <b>{people}</b>
        </div>
        <div className="stat">
          <span className="muted">Notes</span>
          <b>{notes}</b>
        </div>
        <div className="stat">
          <span className="muted">Pending jobs</span>
          <b>{pending}</b>
        </div>
        <div className="stat">
          <span className="muted">didEnabled</span>
          <b>{enabled ? "On" : "Off"}</b>
        </div>
      </div>
      <p className="muted">{messages} contact messages are waiting in the office.</p>
      {can(user, "jobs.process") ? (
        <form action={processJobs}>
          <button className="btn" type="submit">
            Run due jobs
          </button>
        </form>
      ) : null}
      <h2>Recent slips</h2>
      <div className="stack">
        {slips.map((slip) => (
          <article key={slip.id} className="sheet">
            <p className="kicker">
              {slip.user.name} · week of {displayDay(slip.weekKey)}
            </p>
            <CountChip count={slip.didCount} />
            <p>{slip.line}</p>
          </article>
        ))}
        {!slips.length ? <p>No slips filed yet.</p> : null}
      </div>
      <p>
        <Link href="/admin/notes">Open every note</Link>
      </p>
    </>
  );
}
