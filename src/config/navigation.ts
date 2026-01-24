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
  Video,
  ClipboardList,
  Sparkles,
  Brain,
  ScrollText,
  UserPlus,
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
      { label: "Quizzes", href: "/student/quizzes", icon: ClipboardList },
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
      { label: "Dashboard", href: "/instructor/dashboard", icon: LayoutDashboard },
      { label: "My Courses", href: "/instructor/courses", icon: FolderOpen },
    ],
  },
  {
    title: "Teaching",
    items: [
      { label: "Quizzes", href: "/instructor/quizzes", icon: ClipboardList },
      { label: "Assignments", href: "/instructor/assignments", icon: FileText },
      { label: "Live Sessions", href: "/instructor/live-sessions", icon: Video },
      { label: "AI Tools", href: "/instructor/ai", icon: Sparkles },
    ],
  },
  {
    title: "Communication",
    items: [
      { label: "Messages", href: "/instructor/messages", icon: MessageSquare },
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
      { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
      { label: "Users", href: "/admin/users", icon: Users },
      { label: "Instructor Enrollment", href: "/admin/instructors", icon: UserPlus },
    ],
  },
  {
    title: "Governance",
    items: [
      { label: "Courses", href: "/admin/courses", icon: BookOpen },
      { label: "Quizzes", href: "/admin/quizzes", icon: ClipboardList },
      { label: "Live Sessions", href: "/admin/live-sessions", icon: Video },
      { label: "AI Usage", href: "/admin/ai", icon: Brain },
    ],
  },
  {
    title: "Communication",
    items: [
      { label: "Notifications", href: "/admin/notifications", icon: Bell },
      { label: "Audit Logs", href: "/admin/audit-logs", icon: ScrollText },
    ],
  },
  {
    title: "System",
    items: [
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
