import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms for using the Did Today desk: one sentence a day, a week count, and no medical claims.",
};

export default function TermsPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0", maxWidth: "44rem" }}>
      <PageIntro
        kicker="Terms"
        title="Use the desk as a record"
        lede="Did Today keeps sentences and a count of notes. That is the whole service on this install."
      />
      <p>
        You agree to write notes that are yours to store. One sentence per day, a place, and the week count. You will
        not use the desk to harass another person or to store secrets that do not belong to you.
      </p>
      <p>
        The plans on the public site describe editions of the desk. This install does not take payment, does not
        create a subscription, and does not send email. A plan name is a label, not an invoice.
      </p>
      <p>
        Staff accounts may edit content and run jobs. Staff may not edit roles and may not delete users. Trying to do
        either through a crafted request is refused.
      </p>
      <p>
        The software is provided as a local record. It does not score a body and it does not give medical advice. If
        you need care, talk with a clinician. The desk will still be here for the sentence afterward.
      </p>
    </div>
  );
}
