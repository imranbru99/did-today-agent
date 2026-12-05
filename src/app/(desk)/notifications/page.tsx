import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatStamp } from "@/lib/format";
import { markAllRead, markNotificationRead } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Notices" };

export default async function NoticesPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  const notices = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return (
    <>
      <PageIntro kicker="Notices" title="When a week is filed" lede="DID_COUNT writes a notice if you asked for one." />
      <Flash saved={query.saved} />
      {notices.some((notice) => !notice.read) ? (
        <form action={markAllRead}>
          <button className="btn btn-ghost" type="submit">
            Mark all read
          </button>
        </form>
      ) : null}
      <div className="stack">
        {notices.map((notice) => (
          <article key={notice.id} className="sheet">
            <p className="kicker">{notice.read ? "Read" : "New"}</p>
            <h2>{notice.title}</h2>
            <p>{notice.body}</p>
            <p className="muted">{formatStamp(notice.createdAt)}</p>
            {!notice.read ? (
              <form action={markNotificationRead}>
                <input type="hidden" name="id" value={notice.id} />
                <button className="btn" type="submit">
                  Mark read
                </button>
              </form>
            ) : null}
          </article>
        ))}
        {!notices.length ? <p>No notices yet.</p> : null}
      </div>
    </>
  );
}
