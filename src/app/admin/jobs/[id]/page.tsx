import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatStamp } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Job" };

export default async function JobDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requirePermission("jobs.read");
  const { id } = await params;
  const query = await searchParams;
  const job = await prisma.job.findUnique({
    where: { id },
    include: { createdBy: { select: { name: true, email: true } } },
  });
  if (!job) notFound();
  return (
    <>
      <PageIntro kicker={job.type} title={job.status} lede={formatStamp(job.createdAt)} />
      <Flash saved={query.saved} />
      <article className="sheet">
        <p>
          <strong>Payload.</strong> {job.payload}
        </p>
        <p>
          <strong>Attempts.</strong> {job.attempts}
        </p>
        <p>
          <strong>Queued by.</strong> {job.createdBy ? `${job.createdBy.name} (${job.createdBy.email})` : "System"}
        </p>
        <p>
          <strong>Result.</strong> {job.result || "None yet."}
        </p>
        {job.lastError ? (
          <p>
            <strong>Error.</strong> {job.lastError}
          </p>
        ) : null}
      </article>
    </>
  );
}
