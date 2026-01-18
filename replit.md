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
├── app/                    # Next.js App Router pages
│   ├── globals.css         # Global styles with Tailwind and CSS variables
│   ├── layout.tsx          # Root layout with providers
│   ├── page.tsx            # Home page
│   ├── (auth)/             # Auth route group
│   │   ├── layout.tsx      # Auth layout (centered, branding)
│   │   ├── login/page.tsx  # Login page
│   │   └── signup/page.tsx # Signup page
│   └── (protected)/        # Protected route group
│       ├── layout.tsx      # RequireAuth wrapper
│       └── dashboard/page.tsx
├── components/
│   ├── auth/               # Auth guard components
│   │   ├── require-auth.tsx
│   │   └── require-role.tsx
│   └── ui/                 # Reusable UI components (shadcn/ui style)
│       ├── button.tsx
│       ├── card.tsx
│       ├── input.tsx
│       ├── label.tsx
│       ├── select.tsx
│       ├── alert.tsx
│       └── toaster.tsx
├── contexts/               # React context providers
│   ├── auth-context.tsx    # Authentication state management
│   └── notification-context.tsx
├── lib/
│   ├── api/                # API client and configuration
│   │   ├── index.ts
│   │   ├── client.ts       # Axios client with interceptors
│   │   ├── config.ts       # API endpoints and base URL
│   │   ├── auth.ts         # Auth API functions
│   │   └── types.ts
│   ├── utils.ts
│   └── toast.ts
├── providers/
│   ├── index.tsx
│   ├── query-provider.tsx
│   └── theme-provider.tsx
└── types/
    ├── auth.ts
    └── notification.ts
```

## Routes
- `/` - Home page (public)
- `/login` - Login page
- `/signup` - Signup page (student/instructor role selection)
- `/dashboard` - Protected dashboard (requires auth)

## Auth Guards
- **RequireAuth** - Redirects to /login if not authenticated, blocks suspended users
- **RequireRole** - Shows access denied if user role not in allowedRoles list

## Global Providers
The app uses these providers (mounted in order):
1. **QueryProvider** - TanStack Query for data fetching/caching
2. **ThemeProvider** - Dark/light mode support via next-themes
3. **AuthProvider** - Authentication state (tokens, user)
4. **NotificationProvider** - In-app notification management
5. **Toaster** - Toast notification system (Sonner)

## API Client
- **Base URL**: https://lms-core--wkurts247.replit.app
- **Version**: /api/v1 (all endpoints including auth)
- **Auth endpoints**: /api/v1/auth/*
- **Features**:
  - Automatic Bearer token injection
  - Token refresh on 401
  - Global error handling (401, 403, 500)
  - Request queue during token refresh

## Scripts
- `npm run dev` - Start development server on port 5000
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier

## Styling
Using Tailwind CSS v4 with shadcn/ui theming:
- CSS variables for colors defined in `globals.css`
- Dark mode support via `.dark` class
- Responsive design with mobile-first approach
- Theme configuration in `@theme` block

## Recent Changes
- **Jan 2026**: Added auth pages (login, signup) with form validation
- **Jan 2026**: Added RequireAuth and RequireRole guard components
- **Jan 2026**: Added API client with Axios, token refresh, and error handling
- **Jan 2026**: Added global providers (Query, Auth, Notifications, Theme, Toast)
- **Jan 2026**: Initial project setup with Next.js, TypeScript, Tailwind CSS, shadcn/ui

## User Preferences
- Mobile responsiveness is a priority
- Backend API endpoints are ready (will be integrated later)
- Role-based UI enforcement required
- No hardcoded role assumptions
- Server-safe patterns (Next.js App Router)

## API Integration Notes
- Backend base URL: https://lms-core--wkurts247.replit.app
- Auth: JWT Bearer tokens in Authorization header
- Roles: STUDENT, INSTRUCTOR, ADMIN
- Token refresh: POST /api/v1/auth/refresh with refreshToken body
