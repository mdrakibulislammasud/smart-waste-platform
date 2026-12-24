import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isUserRole, type UserRole } from "@/lib/role-routing";

export async function requireRole(allowedRoles: UserRole[]) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) redirect("/sign-in");
  if ((session.user as { isActive?: boolean }).isActive === false) redirect("/unauthorized");

  const role: unknown = session.user.role;
  if (!isUserRole(role)) redirect("/unauthorized");
  if (!allowedRoles.includes(role)) redirect("/forbidden");

  return session;
}
