import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { deleteTestimonial, saveTestimonial } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Quotes" };

export default async function TestimonialsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requirePermission("content.write");
  const query = await searchParams;
  const quotes = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageIntro kicker="Quotes" title="Lines on the front page" lede="Published quotes appear beside the journal on the home page." />
      <Flash saved={query.saved} error={query.error} />
      <form className="fields" action={saveTestimonial}>
        <h2>Add a quote</h2>
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Role
          <input name="role" />
        </label>
        <label>
          Quote
          <textarea name="quote" required minLength={12} />
        </label>
        <label>
          Order
          <input name="sortOrder" type="number" defaultValue={quotes.length + 1} />
        </label>
        <label className="check">
          <input type="checkbox" name="published" defaultChecked />
          Published
        </label>
        <button className="btn" type="submit">
          Save quote
        </button>
      </form>
      <div className="stack" style={{ marginTop: "1rem" }}>
        {quotes.map((quote) => (
          <article key={quote.id} className="sheet">
            <form action={saveTestimonial} className="fields">
              <input type="hidden" name="id" value={quote.id} />
              <label>
                Name
                <input name="name" defaultValue={quote.name} />
              </label>
              <label>
                Role
                <input name="role" defaultValue={quote.role} />
              </label>
              <label>
                Quote
                <textarea name="quote" defaultValue={quote.quote} />
              </label>
              <label>
                Order
                <input name="sortOrder" type="number" defaultValue={quote.sortOrder} />
              </label>
              <label className="check">
                <input type="checkbox" name="published" defaultChecked={quote.published} />
                Published
              </label>
              <button className="btn" type="submit">
                Update
              </button>
            </form>
            <form action={deleteTestimonial}>
              <input type="hidden" name="id" value={quote.id} />
              <label className="check">
                <input type="checkbox" name="confirm" />
                Confirm removal
              </label>
              <button className="btn btn-ghost" type="submit">
                Remove
              </button>
            </form>
          </article>
        ))}
      </div>
    </>
  );
}
