"use client";

import { RequireRole } from "@/components/auth/require-role";
import { RoleLayout } from "@/components/layout";
import { getNavigationForRole } from "@/config/navigation";

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const navigation = getNavigationForRole("STUDENT");

  return (
    <RequireRole allowedRoles={["STUDENT"]} fallbackPath="/login">
      <RoleLayout navigation={navigation}>{children}</RoleLayout>
    </RequireRole>
  );
}
