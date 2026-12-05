import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { todayKey, formatStamp } from "@/lib/format";
import { enqueueCountJob, processJobs } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Jobs" };

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string; processed?: string; completed?: string; skipped?: string; failed?: string }>;
}) {
  await requirePermission("jobs.read");
  const query = await searchParams;
  const [jobs, people] = await Promise.all([
    prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 40, include: { createdBy: { select: { name: true } } } }),
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, email: true } }),
  ]);
  return (
    <>
      <PageIntro
        kicker="DID_COUNT"
        title="Week filing queue"
        lede="Enqueue a person and any day inside the week. Run due jobs here, or with npm run jobs. didEnabled off means a skip."
      />
      <Flash
        saved={query.saved}
        error={query.error}
        processed={query.processed}
        completed={query.completed}
        skipped={query.skipped}
        failed={query.failed}
      />
      <form className="fields" action={enqueueCountJob}>
        <label>
          Person
          <select name="userId" required>
            {people.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name} ({person.email})
              </option>
            ))}
          </select>
        </label>
        <label>
          A day in the week
          <input name="weekKey" type="date" required defaultValue={todayKey()} />
        </label>
        <button className="btn" type="submit">
          Enqueue DID_COUNT
        </button>
      </form>
      <form action={processJobs} style={{ margin: "1rem 0" }}>
        <button className="btn" type="submit">
          Run due jobs
        </button>
      </form>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>When</th>
              <th>Type</th>
              <th>Status</th>
              <th>By</th>
              <th>Result</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>
                  <Link href={`/admin/jobs/${job.id}`}>{formatStamp(job.createdAt)}</Link>
                </td>
                <td>{job.type}</td>
                <td>{job.status}</td>
                <td>{job.createdBy?.name || "System"}</td>
                <td>{job.result || job.lastError}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
