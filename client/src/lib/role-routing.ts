export type UserRole = "customer" | "operator" | "admin";

export const ROLE_HOME: Record<UserRole, string> = {
  customer: "/dashboard",
  operator: "/operator/dashboard",
  admin: "/admin/dashboard",
};

export function isUserRole(value: unknown): value is UserRole {
  return value === "customer" || value === "operator" || value === "admin";
}
