import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatStamp } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All notices" };

export default async function AdminNoticesPage() {
  await requirePermission("notifications.read");
  const notices = await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    take: 80,
    include: { user: { select: { name: true, email: true } } },
  });
  return (
    <>
      <PageIntro kicker="Notices" title="In-app notices" lede="Week filings appear here when the person asked to be told." />
      <div className="stack">
        {notices.map((notice) => (
          <article key={notice.id} className="sheet">
            <p className="kicker">
              {notice.user.name} · {notice.read ? "Read" : "Unread"} · {formatStamp(notice.createdAt)}
            </p>
            <h2>{notice.title}</h2>
            <p>{notice.body}</p>
          </article>
        ))}
        {!notices.length ? <p>No notices yet.</p> : null}
      </div>
    </>
  );
}
