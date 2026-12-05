import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { LoginForm } from "@/components/forms";
import { one } from "@/lib/format";

export const metadata: Metadata = { title: "Sign in", description: "Sign in to the Did Today desk." };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const query = await searchParams;
  const next = one(query.next).startsWith("/") ? one(query.next) : "/dashboard";
  return (
    <div className="wrap" style={{ padding: "2rem 0" }}>
      <PageIntro kicker="Desk" title="Sign in" lede="Use the email and password for your desk. The session cookie is httpOnly." />
      <LoginForm next={next} />
      <p>
        New here? <Link href="/register">Open a desk</Link>.
      </p>
    </div>
  );
}
