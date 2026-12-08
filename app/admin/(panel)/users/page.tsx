import { db } from "@/lib/server/db";
import { getAuthUser, hasRole } from "@/lib/server/auth";
import { PageTitle, Card, Table, Td, Empty } from "@/components/admin/ui";
import RoleSelect from "@/components/admin/RoleSelect";

export default async function UsersPage() {
  const me = await getAuthUser();
  if (!me || !hasRole(me.role, "SUPER_ADMIN")) {
    return (<><PageTitle title="Staff & roles" /><Card><p className="text-sm">Only super admins can manage staff roles.</p></Card></>);
  }
  const users = await db.user.findMany({
    where: { role: { not: "CUSTOMER" } },
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, email: true, role: true, lastLoginAt: true },
  });
  return (
    <>
      <PageTitle title="Staff & roles" subtitle="To add a staff member, have them create an account, then give them a role here. Changing a role signs them out everywhere." />
      <Card>
        {users.length === 0 ? <Empty>No staff accounts.</Empty> : (
          <Table head={["Name", "Email", "Role", "Last sign-in"]}>
            {users.map((u) => (
              <tr key={u.id}>
                <Td className="font-semibold">{u.name}{u.id === me.id && <span className="ml-2 text-xs text-ink/50">(you)</span>}</Td>
                <Td>{u.email}</Td>
                <Td><RoleSelect id={u.id} role={u.role} disabled={u.role === "SUPER_ADMIN" || u.id === me.id} /></Td>
                <Td>{u.lastLoginAt ? u.lastLoginAt.toLocaleString("en-IN") : "never"}</Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
