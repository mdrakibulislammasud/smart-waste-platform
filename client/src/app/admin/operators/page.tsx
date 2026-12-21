import { redirect } from "next/navigation";

/** Assignment route alias; the dashboard implementation remains the single source of truth. */
export default function AdminOperatorsRoute() {
  redirect("/admin/dashboard/operators");
}
