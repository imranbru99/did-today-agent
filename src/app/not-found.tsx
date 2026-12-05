import Link from "next/link";

export const metadata = { title: "Missing page" };

export default function NotFound() {
  return (
    <main id="main" className="wrap" style={{ padding: "3rem 0" }}>
      <p className="kicker">Apricot desk</p>
      <h1>That page is not on the desk</h1>
      <p className="lede">The address does not match a public page, a note, or an office screen.</p>
      <Link className="btn" href="/">
        Back to Did Today
      </Link>
    </main>
  );
}
