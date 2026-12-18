import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isUserRole, ROLE_HOME } from "@/lib/role-routing";

export default async function AuthRedirectPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");
  const role: unknown = session.user.role;
  redirect(isUserRole(role) ? ROLE_HOME[role] : "/unauthorized");
}
