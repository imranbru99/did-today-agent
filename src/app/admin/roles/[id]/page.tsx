import { notFound, redirect } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { saveRole } from "@/server/admin-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Edit role" };

export default async function RoleEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const actor = await requireUser();
  if (actor.role !== "ADMIN") redirect("/forbidden");
  const { id } = await params;
  const query = await searchParams;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: true },
  });
  if (!role) notFound();
  const permissions = await prisma.permission.findMany({ orderBy: { key: "asc" } });
  const selected = new Set(role.permissions.map((row) => row.permissionId));
  return (
    <>
      <PageIntro kicker="Role" title={role.name} lede="Staff cannot hold users.delete or roles.write. The admin role keeps both." />
      <Flash saved={query.saved} error={query.error} />
      <form className="fields" action={saveRole}>
        <input type="hidden" name="id" value={role.id} />
        <label>
          Description
          <textarea name="description" defaultValue={role.description} required minLength={8} />
        </label>
        <fieldset>
          <legend>Permissions</legend>
          {permissions.map((permission) => (
            <label key={permission.id} className="check">
              <input type="checkbox" name="permissionId" value={permission.id} defaultChecked={selected.has(permission.id)} />
              <span>
                <strong>{permission.name}</strong> — {permission.description}
              </span>
            </label>
          ))}
        </fieldset>
        <button className="btn" type="submit">
          Save role
        </button>
      </form>
    </>
  );
}
