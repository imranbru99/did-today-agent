import { PageIntro } from "@/components/bits";
import { PERMISSIONS, STAFF_EXCLUDED } from "@/lib/permissions";
import { prisma } from "@/lib/db";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Permissions" };

export default async function PermissionsPage() {
  await requireDesk();
  const rows = await prisma.permission.findMany({
    include: { roles: { include: { role: true } } },
    orderBy: { key: "asc" },
  });
  const excluded = new Set<string>(STAFF_EXCLUDED);
  return (
    <>
      <PageIntro
        kicker="Permissions"
        title="What each key allows"
        lede="The catalog matches the keys enforced in server actions. Staff never receive the two excluded keys."
      />
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Key</th>
              <th>Meaning</th>
              <th>Roles</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>
                  {row.key}
                  {excluded.has(row.key) ? <div className="muted">Kept off staff</div> : null}
                </td>
                <td>
                  <strong>{row.name}</strong>
                  <div>{row.description}</div>
                </td>
                <td>{row.roles.map((link) => link.role.name).join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted">{PERMISSIONS.length} permissions are defined for this install.</p>
    </>
  );
}
