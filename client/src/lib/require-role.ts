import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isUserRole, ROLE_HOME, type UserRole } from "@/lib/role-routing";

export async function requireRole(allowedRoles: UserRole[]) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) redirect("/sign-in");

  const role: unknown = session.user.role;
  if (!isUserRole(role)) redirect("/sign-in");
  if (!allowedRoles.includes(role)) redirect(ROLE_HOME[role]);

  return session;
}
