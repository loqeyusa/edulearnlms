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
- **Video**: Agora RTC SDK NG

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
│   │   └── student/
│   │       ├── page.tsx            # Dashboard with progress, sessions, notifications
│   │       ├── courses/
│   │       │   ├── page.tsx        # Course list
│   │       │   └── [courseId]/
│   │       │       ├── page.tsx    # Course viewer with modules
│   │       │       └── lessons/[lessonId]/page.tsx
│   │       ├── live-sessions/
│   │       │   ├── page.tsx        # Live sessions list
│   │       │   └── [sessionId]/page.tsx  # Join live / Watch recording
│   │       ├── quizzes/[quizId]/
│   │       │   ├── page.tsx        # Quiz with timer
│   │       │   ├── results/page.tsx
│   │       │   └── leaderboard/page.tsx
│   │       └── assignments/[id]/page.tsx  # View, submit, feedback
│   ├── (instructor)/               # Instructor routes
│   │   ├── layout.tsx
│   │   └── instructor/page.tsx
│   └── (admin)/                    # Admin routes
│       ├── layout.tsx
│       └── admin/page.tsx
├── components/
│   ├── auth/
│   │   ├── require-auth.tsx
│   │   └── require-role.tsx
│   ├── layout/
│   │   ├── index.ts
│   │   ├── sidebar.tsx
│   │   ├── topbar.tsx
│   │   └── role-layout.tsx
│   └── ui/
├── config/
│   └── navigation.ts               # Role-specific nav items
├── contexts/
│   ├── auth-context.tsx
│   └── notification-context.tsx
├── lib/
│   ├── api/
│   │   ├── index.ts
│   │   ├── client.ts, config.ts, auth.ts, types.ts
│   │   ├── progress.ts             # GET /progress/my-courses, etc.
│   │   ├── courses.ts              # GET /courses, hierarchy, lessons
│   │   ├── notifications.ts        # GET /notifications
│   │   ├── live-sessions.ts        # Join, leave, attendance, recording
│   │   ├── quizzes.ts              # Quiz attempts, submit, leaderboard
│   │   ├── assignments.ts          # Submit, get submissions
│   │   └── storage.ts              # File upload via signed URL
│   ├── utils.ts
│   └── toast.ts
├── providers/
└── types/
```

## Student Features

### Dashboard (/student)
- Progress overview with enrolled courses count
- Average completion percentage across courses
- Upcoming live sessions preview
- Unread notifications count and preview
- Quick links to courses

### Course Viewer (/student/courses, /student/courses/:courseId)
- Course list with search filter
- Course details with progress bar
- Module accordion with lessons
- Published content only

### Lesson Viewer (/student/courses/:courseId/lessons/:lessonId)
- Renders TEXT, VIDEO, FILE, EMBED content types
- Previous/Next navigation
- Mark complete button
- Progress tracking updates

### Live Sessions (/student/live-sessions, /student/live-sessions/:sessionId)
- Upcoming sessions list with tabs (Live Now, Upcoming, Past)
- Join live sessions via Agora SDK
- Video/audio toggle controls
- Participant count display
- Recording playback for ended sessions
- Attendance tracking (via join/leave API)

### Quizzes (/student/quizzes/:quizId)
- Quiz info screen before starting
- Timer enforcement (countdown)
- Question navigation with answer status
- MCQ and MULTI_SELECT support
- Auto-submit when time runs out
- Results page with score and answer review
- Leaderboard page

### Assignments (/student/assignments/:id)
- View assignment instructions
- Text content submission
- File upload via signed URL
- View grade and instructor feedback
- Submission history
- Resubmission support (if allowed)

## API Endpoints Used
- GET /progress/my-courses
- GET /progress/courses/:courseId
- POST /progress/lessons/:lessonId/complete
- GET /courses/:id/hierarchy
- GET /lessons/:lessonId
- GET /live-sessions/upcoming
- GET /live-sessions/:id
- POST /live-sessions/:id/join
- POST /live-sessions/:id/leave
- GET /live-sessions/:id/recording
- GET /notifications
- GET /notifications/unread-count
- GET /quizzes/:id
- POST /quizzes/:id/attempts
- POST /quizzes/attempts/:attemptId/submit
- GET /quizzes/:id/leaderboard
- GET /assignments/:id
- POST /assignments/:id/submissions
- GET /assignments/:id/my-submissions
- POST /storage/upload-url

## Environment Variables
- NEXT_PUBLIC_AGORA_APP_ID - Agora App ID for live video

## Recent Changes
- **Jan 2026**: Added student live sessions with Agora integration and recording playback
- **Jan 2026**: Added student quizzes with timer, results, leaderboard
- **Jan 2026**: Added student assignments with file upload and feedback
- **Jan 2026**: Added student course viewer with modules and lessons
- **Jan 2026**: Added student dashboard with progress, sessions, notifications
- **Jan 2026**: Added role-based layouts (student, instructor, admin)
- **Jan 2026**: Added auth pages and guards
- **Jan 2026**: Initial project setup

## User Preferences
- Mobile responsiveness is a priority
- Role-based UI enforcement required
- No hardcoded role assumptions
- No cross-role UI leaks
- Published content only for students
