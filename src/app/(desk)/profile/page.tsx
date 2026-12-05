import { Flash, PageIntro } from "@/components/bits";
import { PasswordForm, ProfileForm } from "@/components/forms";
import { requireUser } from "@/server/session";

export const metadata = { title: "Profile" };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  return (
    <>
      <PageIntro kicker="Profile" title={user.name} lede={user.email} />
      <Flash saved={query.saved} />
      <h2>Contact details</h2>
      <ProfileForm name={user.name} phone={user.phone} address={user.address} />
      <h2>Password</h2>
      <PasswordForm />
    </>
  );
}
