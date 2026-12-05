import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatStamp } from "@/lib/format";

export const metadata: Metadata = {
  title: "Journal",
  description: "Essays from the Did Today desk about one sentence and the weekly note count.",
};

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
  });
  return (
    <div className="wrap" style={{ padding: "2rem 0" }}>
      <PageIntro
        kicker="Journal"
        title="Notes about the notes"
        lede="The journal explains the sentence, the week window, and the shelf. It is not a set of instructions for changing a body."
      />
      <div className="stack">
        {posts.map((post) => (
          <article key={post.id} className="sheet">
            <p className="kicker">
              {post.authorName} · {formatStamp(post.publishedAt)}
            </p>
            <h2>
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>
            <p>{post.excerpt}</p>
          </article>
        ))}
        {!posts.length ? <p>The journal is empty right now.</p> : null}
      </div>
    </div>
  );
}
