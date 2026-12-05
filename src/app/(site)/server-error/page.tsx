import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "Server trouble",
  description: "What to do when the Did Today desk cannot finish a request.",
};

export default function ServerErrorPage() {
  return (
    <div className="wrap" style={{ padding: "2rem 0" }}>
      <PageIntro
        kicker="Desk"
        title="The desk could not finish that"
        lede="This page explains a server-side failure. Your notes are still in the SQLite file if the failure happened after they were saved."
      />
      <div className="prose" style={{ maxWidth: "42rem" }}>
        <p>
          Refresh the page you came from. If the sentence was in the middle of saving, open Today and check whether
          the day already has a note before you write it again. One day holds one note.
        </p>
        <p>
          DID_COUNT either files a slip or records a skip. A failed job stays on the office queue with the error, and
          an admin can run due jobs again. Did Today does not score a body while it recovers.
        </p>
        <p>
          <Link className="btn" href="/">
            Back to the front page
          </Link>
        </p>
      </div>
    </div>
  );
}
