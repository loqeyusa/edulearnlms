"use client";

import { RequireRole } from "@/components/auth/require-role";
import { RoleLayout } from "@/components/layout";
import { getNavigationForRole } from "@/config/navigation";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const navigation = getNavigationForRole("ADMIN");

  return (
    <RequireRole allowedRoles={["ADMIN"]} fallbackPath="/login">
      <RoleLayout navigation={navigation}>{children}</RoleLayout>
    </RequireRole>
  );
}
