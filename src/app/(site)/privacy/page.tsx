import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How Did Today stores sentences, week slips, and the session cookie on this install.",
};

export default function PrivacyPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0", maxWidth: "44rem" }}>
      <PageIntro
        kicker="Privacy"
        title="What stays on this install"
        lede="Notes, slips, and messages live in the SQLite file for this desk. They are not sold and they are not sent to an outside model."
      />
      <p>
        An account stores a name, email, optional phone, optional address, a password hash, a role, and whether you
        want an in-app notice when DID_COUNT files a week. The password is hashed with bcrypt. The session is an
        HS256 JWT in an httpOnly cookie named didtoday_session. The cookie is not readable by page scripts.
      </p>
      <p>
        A note stores the day, the sentence, and the place. A week slip stores the Monday of that week, the count of
        notes, and the filed line. The office can read notes when the role allows it. A member sees their own notes.
      </p>
      <p>
        Contact messages store the name, email, subject, and message you submit. If you are signed in, the message is
        linked to your account so the office can tell who wrote it.
      </p>
      <p>
        You can download a CSV of your notes from the desk. An admin can remove an account. Staff cannot delete users.
        This page describes the local install. It is not a promise about a hosted service that does not exist here.
      </p>
    </div>
  );
}
