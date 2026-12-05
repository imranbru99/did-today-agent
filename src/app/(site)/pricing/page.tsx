import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "Plans",
  description: "Pocket, household, and office plans for Did Today. This install does not take payment.",
};

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="wrap" style={{ padding: "2rem 0" }}>
      <PageIntro
        kicker="Plans"
        title="A desk, not a checkout"
        lede="The plans describe who the desk is for. This install does not take payment and does not store a card."
      />
      <div className="grid-3">
        {plans.map((plan) => (
          <article key={plan.id} className={plan.highlighted ? "slip-card" : "sheet"}>
            <p className="kicker">{plan.name}</p>
            <h2>
              {plan.price} <span style={{ fontSize: "1rem" }}>/ {plan.period}</span>
            </h2>
            <p>{plan.description}</p>
            <ul>
              {plan.features.split("\n").filter(Boolean).map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <p style={{ marginTop: "1.2rem" }}>
        Questions about a plan go to the <Link href="/contact">contact desk</Link>.
      </p>
    </div>
  );
}
