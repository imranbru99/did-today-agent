import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { RegisterForm } from "@/components/forms";

export const metadata: Metadata = {
  title: "Open a desk",
  description: "Create a Did Today account and write the first sentence.",
};

export default function RegisterPage() {
  return (
    <div className="wrap" style={{ padding: "2rem 0" }}>
      <PageIntro
        kicker="Desk"
        title="Open a desk"
        lede="A new account is a member. You can write your own sentences. An admin assigns any other role."
      />
      <RegisterForm />
      <p>
        Already have a desk? <Link href="/login">Sign in</Link>.
      </p>
    </div>
  );
}
