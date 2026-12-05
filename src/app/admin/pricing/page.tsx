import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { deletePlan, savePlan } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Plans" };

export default async function AdminPricingPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requirePermission("content.write");
  const query = await searchParams;
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageIntro kicker="Plans" title="Public plan copy" lede="One feature per line. This install still does not take payment." />
      <Flash saved={query.saved} error={query.error} />
      <form className="fields" action={savePlan}>
        <h2>Add a plan</h2>
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Price
          <input name="price" defaultValue="$0" />
        </label>
        <label>
          Period
          <input name="period" defaultValue="month" />
        </label>
        <label>
          Description
          <textarea name="description" required />
        </label>
        <label>
          Features
          <textarea name="features" placeholder="One feature per line" />
        </label>
        <label>
          Order
          <input name="sortOrder" type="number" defaultValue={plans.length + 1} />
        </label>
        <label className="check">
          <input type="checkbox" name="highlighted" />
          Highlight on the plans page
        </label>
        <button className="btn" type="submit">
          Save plan
        </button>
      </form>
      <div className="stack" style={{ marginTop: "1rem" }}>
        {plans.map((plan) => (
          <article key={plan.id} className="sheet">
            <form action={savePlan} className="fields">
              <input type="hidden" name="id" value={plan.id} />
              <label>
                Name
                <input name="name" defaultValue={plan.name} />
              </label>
              <label>
                Price
                <input name="price" defaultValue={plan.price} />
              </label>
              <label>
                Period
                <input name="period" defaultValue={plan.period} />
              </label>
              <label>
                Description
                <textarea name="description" defaultValue={plan.description} />
              </label>
              <label>
                Features
                <textarea name="features" defaultValue={plan.features} />
              </label>
              <label>
                Order
                <input name="sortOrder" type="number" defaultValue={plan.sortOrder} />
              </label>
              <label className="check">
                <input type="checkbox" name="highlighted" defaultChecked={plan.highlighted} />
                Highlight
              </label>
              <button className="btn" type="submit">
                Update
              </button>
            </form>
            <form action={deletePlan}>
              <input type="hidden" name="id" value={plan.id} />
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
