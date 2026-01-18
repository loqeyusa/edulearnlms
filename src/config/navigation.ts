import {
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  Users,
  Settings,
  FileText,
  BarChart3,
  MessageSquare,
  Bell,
  Shield,
  UserCog,
  FolderOpen,
  PlusCircle,
  Video,
  type LucideIcon,
} from "lucide-react";
import type { UserRole } from "@/types/auth";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export interface NavSection {
  title?: string;
  items: NavItem[];
}

const studentNavigation: NavSection[] = [
  {
    items: [
      { label: "Dashboard", href: "/student", icon: LayoutDashboard },
      { label: "My Courses", href: "/student/courses", icon: BookOpen },
      { label: "Live Sessions", href: "/student/live-sessions", icon: Video },
      { label: "Assignments", href: "/student/assignments", icon: FileText },
      { label: "Grades", href: "/student/grades", icon: BarChart3 },
    ],
  },
  {
    title: "Communication",
    items: [
      { label: "Messages", href: "/student/messages", icon: MessageSquare },
      { label: "Notifications", href: "/student/notifications", icon: Bell },
    ],
  },
  {
    title: "Account",
    items: [{ label: "Settings", href: "/student/settings", icon: Settings }],
  },
];

const instructorNavigation: NavSection[] = [
  {
    items: [
      { label: "Dashboard", href: "/instructor", icon: LayoutDashboard },
      { label: "My Courses", href: "/instructor/courses", icon: FolderOpen },
      {
        label: "Create Course",
        href: "/instructor/courses/new",
        icon: PlusCircle,
      },
    ],
  },
  {
    title: "Teaching",
    items: [
      { label: "Students", href: "/instructor/students", icon: GraduationCap },
      {
        label: "Assignments",
        href: "/instructor/assignments",
        icon: FileText,
      },
      { label: "Analytics", href: "/instructor/analytics", icon: BarChart3 },
    ],
  },
  {
    title: "Communication",
    items: [
      {
        label: "Messages",
        href: "/instructor/messages",
        icon: MessageSquare,
      },
      {
        label: "Notifications",
        href: "/instructor/notifications",
        icon: Bell,
      },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Settings", href: "/instructor/settings", icon: Settings },
    ],
  },
];

const adminNavigation: NavSection[] = [
  {
    items: [
      { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
      { label: "Users", href: "/admin/users", icon: Users },
      { label: "Courses", href: "/admin/courses", icon: BookOpen },
    ],
  },
  {
    title: "Management",
    items: [
      { label: "Instructors", href: "/admin/instructors", icon: UserCog },
      { label: "Students", href: "/admin/students", icon: GraduationCap },
      { label: "Reports", href: "/admin/reports", icon: BarChart3 },
    ],
  },
  {
    title: "System",
    items: [
      { label: "Security", href: "/admin/security", icon: Shield },
      { label: "Settings", href: "/admin/settings", icon: Settings },
    ],
  },
];

export const navigationByRole: Record<UserRole, NavSection[]> = {
  STUDENT: studentNavigation,
  INSTRUCTOR: instructorNavigation,
  ADMIN: adminNavigation,
};

export function getNavigationForRole(role: UserRole): NavSection[] {
  return navigationByRole[role] || [];
}
