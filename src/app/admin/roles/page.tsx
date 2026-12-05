import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { can, requireDesk } from "@/server/session";

export const metadata = { title: "Roles" };

export default async function RolesPage() {
  const actor = await requireDesk();
  const roles = await prisma.role.findMany({
    include: { _count: { select: { users: true, permissions: true } } },
    orderBy: { name: "asc" },
  });
  const editable = can(actor, "roles.write") && actor.role === "ADMIN";
  return (
    <>
      <PageIntro
        kicker="Roles"
        title="ADMIN, STAFF, and USER"
        lede="Staff cannot edit roles. The staff role is kept without delete-account and without edit-role."
      />
      <div className="stack">
        {roles.map((role) => (
          <article key={role.id} className="sheet">
            <h2>{role.name}</h2>
            <p>{role.description}</p>
            <p className="muted">
              {role._count.users} people · {role._count.permissions} permissions
            </p>
            {editable ? (
              <Link className="btn" href={`/admin/roles/${role.id}`}>
                Edit permissions
              </Link>
            ) : (
              <p className="muted">Staff cannot edit roles.</p>
            )}
          </article>
        ))}
      </div>
    </>
  );
}
