"use client";

import type { ReactNode } from "react";
import { useAuth } from "@/components/auth-provider";
import { SellerLockedNotice } from "./ui";

export function useSellerAccess() {
  const { user } = useAuth();
  const approved = Boolean(
    user &&
      user.role === "seller" &&
      user.sellerStatus === "approved" &&
      !user.isSuspended,
  );
  return { user, approved };
}

export function SellerGate({
  children,
  user,
  approved,
}: {
  children: ReactNode;
  user: ReturnType<typeof useAuth>["user"];
  approved: boolean;
}) {
  if (!approved) {
    return (
      <SellerLockedNotice
        status={user?.sellerStatus}
        suspended={Boolean(user?.isSuspended)}
      />
    );
  }
  return <>{children}</>;
}
