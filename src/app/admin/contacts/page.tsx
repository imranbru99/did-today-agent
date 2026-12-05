import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatStamp } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Messages" };

export default async function ContactsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requirePermission("messages.read");
  const query = await searchParams;
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageIntro kicker="Messages" title="From the contact form" lede="These stay on this install. Nothing is emailed." />
      <Flash saved={query.saved} />
      <div className="stack">
        {messages.map((message) => (
          <article key={message.id} className="sheet">
            <p className="kicker">{formatStamp(message.createdAt)}</p>
            <h2>
              <Link href={`/admin/contacts/${message.id}`}>{message.subject}</Link>
            </h2>
            <p>
              {message.name} · {message.email}
            </p>
          </article>
        ))}
        {!messages.length ? <p>No messages yet.</p> : null}
      </div>
    </>
  );
}
