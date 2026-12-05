import Link from "next/link";
import { prisma } from "@/lib/db";
import { didEnabled, publicBrand } from "@/lib/settings";

export default async function HomePage() {
  const [brand, enabled, quotes, posts] = await Promise.all([
    publicBrand(),
    didEnabled(),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" }, take: 3 }),
    prisma.blogPost.findMany({
      where: { published: true },
      orderBy: { publishedAt: "desc" },
      take: 3,
      select: { slug: true, title: true, excerpt: true },
    }),
  ]);

  return (
    <div className="wrap">
      <section className="hero">
        <div>
          <p className="kicker">{brand.deskName}</p>
          <h1>One thing the body did today.</h1>
          <p className="lede">
            {brand.companyName} keeps a single ordinary sentence. Carried the groceries. Walked to the stop. Climbed
            the stairs with the laundry. DID_COUNT then files how many of those notes sit in the current week. The
            number is a count of notes. It is not a score.
          </p>
          <div className="actions">
            <Link className="btn" href="/register">
              Open a desk
            </Link>
            <Link className="btn btn-ghost" href="/how-it-works">
              See how filing works
            </Link>
          </div>
          <p className="muted" style={{ marginTop: "1rem" }}>
            Filing is {enabled ? "on" : "paused"} because didEnabled is {enabled ? "on" : "off"}.
          </p>
        </div>
        <div className="sample-stack">
          <article className="sheet">
            <p className="kicker">A note</p>
            <p className="quote">I carried the groceries from the car to the kitchen counter.</p>
            <p className="muted">Place: kitchen steps</p>
          </article>
          <article className="slip-card">
            <p className="kicker">DID_COUNT</p>
            <h2>4 notes this week</h2>
            <p className="muted">
              Four sentences dated Monday through Sunday are filed. A sentence from last week stays on the shelf and
              does not enter this count.
            </p>
          </article>
        </div>
      </section>

      <section className="grid-3" style={{ margin: "1.5rem 0" }}>
        <article className="sheet">
          <h2>Write the sentence</h2>
          <p>One day holds one note. The words are yours. The desk does not offer a menu of body parts or a rating.</p>
        </article>
        <article className="sheet">
          <h2>Name the place</h2>
          <p>Bus stop, stairwell, mailbox, corner gate. The place is where the thing happened, written in ordinary words.</p>
        </article>
        <article className="sheet">
          <h2>File the week</h2>
          <p>When didEnabled is on, DID_COUNT counts the notes in the Monday-to-Sunday window and writes the line.</p>
        </article>
      </section>

      <section className="grid-2" style={{ margin: "1.5rem 0 2rem" }}>
        <div className="stack">
          <h2>From the journal</h2>
          {posts.map((post) => (
            <article key={post.slug} className="sheet">
              <h3>
                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
              </h3>
              <p>{post.excerpt}</p>
            </article>
          ))}
        </div>
        <div className="stack">
          <h2>What people keep</h2>
          {quotes.map((quote) => (
            <blockquote key={quote.id} className="sheet">
              <p className="quote">{quote.quote}</p>
              <p className="muted">
                {quote.name}, {quote.role}
              </p>
            </blockquote>
          ))}
        </div>
      </section>
    </div>
  );
}
