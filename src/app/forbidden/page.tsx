import Link from "next/link";

export const metadata = { title: "Not allowed" };

export default function ForbiddenPage() {
  return (
    <main id="main" className="wrap" style={{ padding: "3rem 0" }}>
      <p className="kicker">Office</p>
      <h1>That action stays with an admin</h1>
      <p className="lede">
        Staff can run the desk, read notes, and file week counts. Staff cannot edit roles and cannot delete users. If
        you need your own sentences, return to the desk.
      </p>
      <Link className="btn" href="/dashboard">
        Back to the desk
      </Link>
    </main>
  );
}
