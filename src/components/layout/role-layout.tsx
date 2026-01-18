"use client";

import { useState } from "react";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import type { NavSection } from "@/config/navigation";

interface RoleLayoutProps {
  children: React.ReactNode;
  navigation: NavSection[];
}

export function RoleLayout({ children, navigation }: RoleLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen">
      <Sidebar
        navigation={navigation}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex flex-1 flex-col lg:ml-0">
        <Topbar
          onMenuClick={() => setSidebarOpen(true)}
          showMenuButton={true}
        />

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
