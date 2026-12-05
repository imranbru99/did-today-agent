import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "People" };

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const actor = await requirePermission("users.read");
  const query = await searchParams;
  const users = await prisma.user.findMany({
    include: { role: true, _count: { select: { notes: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <>
      <PageIntro
        kicker="People"
        title="Accounts on this install"
        lede={actor.role === "ADMIN" ? "Admins can change roles and delete accounts." : "Staff can update contact details. Staff cannot edit roles and cannot delete users."}
      />
      <Flash saved={query.saved} />
      <p>
        <Link className="btn" href="/admin/users/new">
          New account
        </Link>
      </p>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Notes</th>
              <th>Active</th>
            </tr>
          </thead>
          <tbody>
            {users.map((person) => (
              <tr key={person.id}>
                <td>
                  <Link href={`/admin/users/${person.id}`}>{person.name}</Link>
                </td>
                <td>{person.email}</td>
                <td>{person.role.name}</td>
                <td>{person._count.notes}</td>
                <td>{person.active ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
