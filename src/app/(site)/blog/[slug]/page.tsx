import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatStamp } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({ where: { slug, published: true } });
  if (!post) return { title: "Journal" };
  return { title: post.title, description: post.excerpt };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({ where: { slug, published: true } });
  if (!post) notFound();
  const paragraphs = post.content.split(/\n\n+/).filter(Boolean);
  return (
    <article className="wrap prose" style={{ padding: "2rem 0", maxWidth: "44rem" }}>
      <p className="kicker">
        {post.authorName} · {formatStamp(post.publishedAt)}
      </p>
      <h1>{post.title}</h1>
      <p className="lede">{post.excerpt}</p>
      {paragraphs.map((paragraph, index) => (
        <p key={`${post.id}-${index}`}>{paragraph}</p>
      ))}
    </article>
  );
}
