"use client";

import { RequireRole } from "@/components/auth/require-role";
import { RoleLayout } from "@/components/layout";
import { getNavigationForRole } from "@/config/navigation";

export default function InstructorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const navigation = getNavigationForRole("INSTRUCTOR");

  return (
    <RequireRole allowedRoles={["INSTRUCTOR"]} fallbackPath="/login">
      <RoleLayout navigation={navigation}>{children}</RoleLayout>
    </RequireRole>
  );
}
