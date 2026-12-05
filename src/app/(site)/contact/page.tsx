import type { Metadata } from "next";
import { Flash, PageIntro } from "@/components/bits";
import { ContactForm } from "@/components/forms";
import { publicBrand } from "@/lib/settings";
import { getSessionUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Contact",
  description: "Write to the Did Today desk. Messages stay on this install.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const query = await searchParams;
  const [user, brand] = await Promise.all([getSessionUser(), publicBrand()]);
  return (
    <div className="wrap" style={{ padding: "2rem 0" }}>
      <PageIntro
        kicker="Contact"
        title="Write to the desk"
        lede={`Messages are stored for the office to read. Desk mail is ${brand.supportEmail}. Software contact is Imran Ahmed at me@imrandev.bd.`}
      />
      <Flash saved={query.saved} />
      {query.saved ? <p>The desk has the message.</p> : <ContactForm name={user?.name || ""} email={user?.email || ""} />}
    </div>
  );
}
