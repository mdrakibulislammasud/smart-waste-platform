
"use client";

import { useState } from "react";
import type { MouseEvent, ReactNode } from "react";
import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";
import { isUserRole, ROLE_HOME } from "@/lib/role-routing";

type Props = {
  children: ReactNode;
  className: string;
  categoryId?: string;
};

export function RequestCollectionCTA({
  children,
  className,
  categoryId,
}: Props) {
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(false);

  async function handleRequestPickup(
    event: MouseEvent<HTMLButtonElement>,
  ) {
    event.preventDefault();

    if (isChecking) return;

    setIsChecking(true);

    try {
      // Fetch the latest session when the user clicks.
      const result = await authClient.getSession();
      const session = result.data;

      let destination = "/sign-up";

      if (result.error) {
        destination = "/sign-in";
      } else if (session) {
        const role: unknown = session.user.role;

        if (!isUserRole(role)) {
          destination = "/unauthorized";
        } else if (role === "customer") {
          destination = "/dashboard/request-pickup";
        } else {
          destination = ROLE_HOME[role];
        }
      }

      if (
        categoryId &&
        destination === "/dashboard/request-pickup"
      ) {
        destination = `${destination}?categoryId=${encodeURIComponent(categoryId)}`;
      }

      router.push(destination);
    } catch {
      router.push("/sign-in");
    } finally {
      setIsChecking(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleRequestPickup}
      disabled={isChecking}
      aria-busy={isChecking}
      className={`${className}${isChecking ? " cursor-wait opacity-70" : ""}`}
    >
      {isChecking ? "Checking account…" : children}
    </button>
  );
}
