# EduLearn Frontend

## Overview
Modern learning management platform frontend built with Next.js 16, TypeScript, Tailwind CSS, and shadcn/ui components.

## Tech Stack
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui (with class-variance-authority)
- **State Management**: TanStack Query (React Query)
- **HTTP Client**: Axios
- **Theming**: next-themes
- **Toasts**: Sonner
- **Icons**: Lucide React
- **Linting**: ESLint with Next.js config
- **Formatting**: Prettier

## Project Structure
```
src/
├── app/
│   ├── globals.css
│   ├── layout.tsx
│   ├── page.tsx                    # Home page (public)
│   ├── (auth)/                     # Auth route group
│   │   ├── layout.tsx
│   │   ├── login/page.tsx
│   │   └── signup/page.tsx
│   ├── (protected)/                # Generic protected routes
│   │   ├── layout.tsx
│   │   └── dashboard/page.tsx      # Redirects to role dashboard
│   ├── (student)/                  # Student routes
│   │   ├── layout.tsx              # RequireRole STUDENT guard
│   │   └── student/page.tsx        # Student dashboard
│   ├── (instructor)/               # Instructor routes
│   │   ├── layout.tsx              # RequireRole INSTRUCTOR guard
│   │   └── instructor/page.tsx     # Instructor dashboard
│   └── (admin)/                    # Admin routes
│       ├── layout.tsx              # RequireRole ADMIN guard
│       └── admin/page.tsx          # Admin dashboard
├── components/
│   ├── auth/
│   │   ├── require-auth.tsx
│   │   └── require-role.tsx
│   ├── layout/                     # Shared layout components
│   │   ├── index.ts
│   │   ├── sidebar.tsx
│   │   ├── topbar.tsx
│   │   └── role-layout.tsx
│   └── ui/
│       ├── button.tsx, card.tsx, input.tsx, label.tsx
│       ├── select.tsx, alert.tsx, toaster.tsx
├── config/
│   └── navigation.ts               # Role-specific nav items
├── contexts/
│   ├── auth-context.tsx
│   └── notification-context.tsx
├── lib/
│   ├── api/
│   │   ├── index.ts, client.ts, config.ts
│   │   ├── auth.ts, types.ts
│   ├── utils.ts
│   └── toast.ts
├── providers/
│   ├── index.tsx, query-provider.tsx, theme-provider.tsx
└── types/
    ├── auth.ts
    └── notification.ts
```

## Routes
- `/` - Home page (public)
- `/login` - Login page
- `/signup` - Signup page
- `/dashboard` - Redirects to role-specific dashboard
- `/student` - Student dashboard (STUDENT only)
- `/instructor` - Instructor dashboard (INSTRUCTOR only)
- `/admin` - Admin dashboard (ADMIN only)

## Role-Based Layouts
Each role has its own route group with:
- **RequireRole guard** - Enforces role-based access
- **RoleLayout** - Sidebar + Topbar layout
- **Role-specific navigation** - Defined in `config/navigation.ts`

Navigation items per role:
- **Student**: Dashboard, My Courses, Assignments, Grades, Messages, Notifications, Settings
- **Instructor**: Dashboard, My Courses, Create Course, Students, Assignments, Analytics, Messages, Notifications, Settings
- **Admin**: Dashboard, Users, Courses, Instructors, Students, Reports, Security, Settings

## Layout Components
- **Sidebar** - Collapsible navigation with role-specific items
- **Topbar** - User info, logout, notifications
- **RoleLayout** - Combines sidebar and topbar

## Auth Guards
- **RequireAuth** - Redirects to /login if not authenticated, logs out suspended users
- **RequireRole** - Shows access denied if user role not in allowedRoles

## Global Providers
1. **QueryProvider** - TanStack Query for data fetching/caching
2. **ThemeProvider** - Dark/light mode support
3. **AuthProvider** - Authentication state
4. **NotificationProvider** - In-app notifications
5. **Toaster** - Toast notifications (Sonner)

## API Client
- **Base URL**: https://lms-core--wkurts247.replit.app
- **Version**: /api/v1
- **Features**: Bearer token injection, token refresh on 401, request queuing

## Recent Changes
- **Jan 2026**: Added role-based layouts (student, instructor, admin)
- **Jan 2026**: Added shared layout components (Sidebar, Topbar, RoleLayout)
- **Jan 2026**: Added role-specific navigation config
- **Jan 2026**: Added auth pages (login, signup) with form validation
- **Jan 2026**: Added RequireAuth and RequireRole guard components
- **Jan 2026**: Initial project setup

## User Preferences
- Mobile responsiveness is a priority
- Role-based UI enforcement required
- No hardcoded role assumptions
- No cross-role UI leaks
