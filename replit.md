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
│   │   ├── layout.tsx              # RequireRole INSTRUCTOR guard
│   │   └── instructor/
│   │       ├── page.tsx            # Redirects to dashboard
│   │       ├── dashboard/page.tsx  # Dashboard with stats
│   │       ├── courses/
│   │       │   ├── page.tsx        # Course list
│   │       │   └── [courseId]/page.tsx  # Course builder with modules/lessons
│   │       ├── quizzes/
│   │       │   ├── page.tsx        # Quiz list
│   │       │   └── [id]/page.tsx   # Quiz builder with questions
│   │       ├── assignments/
│   │       │   ├── page.tsx        # Assignment list
│   │       │   └── [id]/page.tsx   # Grading interface
│   │       ├── live-sessions/
│   │       │   ├── page.tsx        # Sessions list with schedule/start/end
│   │       │   └── [id]/page.tsx   # Session detail with attendance/recording
│   │       └── ai/
│   │           ├── page.tsx        # AI tools with notes/quiz generation
│   │           └── history/page.tsx  # Generation history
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
│   │   ├── storage.ts              # File upload via signed URL
│   │   └── instructor.ts           # Instructor API methods (courses, quizzes, sessions, AI)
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

## Instructor Features

### Dashboard (/instructor/dashboard)
- Course stats (total, published, drafts)
- Total enrollments across courses
- Quiz stats (published/draft)
- Upcoming live sessions overview
- Quick links to courses, quizzes, assignments

### Course Builder (/instructor/courses, /instructor/courses/:courseId)
- Course list with search and status filter
- Create new course
- Edit course title, description, status
- Add/delete modules with ordering
- Add/delete lessons within modules
- Publish/unpublish course toggle

### Quiz Builder (/instructor/quizzes, /instructor/quizzes/:id)
- Quiz list across all courses
- Create new quiz (select course + title)
- Edit quiz settings (title, description, time limit, pass threshold)
- Add/delete questions
- MCQ and MULTI_SELECT question types with multiple correct answers
- View quiz leaderboard
- Publish/unpublish quiz toggle

### Assignment Grading (/instructor/assignments, /instructor/assignments/:id)
- Assignment list from instructor's courses
- View submissions with status (PENDING, GRADED, RESUBMITTED)
- Grade submission with score (0-100) and feedback
- Resubmission handling (RESUBMITTED shows as pending)

### Live Sessions (/instructor/live-sessions, /instructor/live-sessions/:id)
- Schedule new sessions with course, title, description, date/time
- View sessions by status (Live, Scheduled, Past)
- Start/end/cancel session controls
- Session detail page with:
  - Session info (scheduled, actual start/end times)
  - Attendance log with join/leave times and duration
  - Recording management (set/view recording URL)

### AI Tools (/instructor/ai, /instructor/ai/history)
- Generate study notes on any topic
  - Topic, context, difficulty inputs
  - Preview generated content
  - Copy to clipboard
- Generate quiz questions
  - Topic, context, difficulty, question count inputs
  - Preview questions with correct answers
  - Copy to clipboard
- Token usage display
- No auto-publish (preview only)
- Generation history page with usage breakdown

## API Endpoints Used

### Student Endpoints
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

### Instructor Endpoints
- GET /courses (list instructor's courses)
- POST /courses (create course)
- GET /courses/:id
- PUT /courses/:id (update course)
- GET /courses/:courseId/modules
- POST /courses/:courseId/modules
- PUT /courses/:courseId/modules/:id
- DELETE /courses/:courseId/modules/:id
- GET /modules/:moduleId/lessons
- POST /modules/:moduleId/lessons
- PUT /modules/:moduleId/lessons/:lessonId
- DELETE /modules/:moduleId/lessons/:lessonId
- GET /quizzes/course/:courseId
- POST /quizzes
- GET /quizzes/:id
- PUT /quizzes/:id
- POST /quizzes/:quizId/questions
- PUT /quizzes/:quizId/questions/:questionId
- DELETE /quizzes/:quizId/questions/:questionId
- GET /quizzes/:id/leaderboard
- GET /assignments/:id
- GET /assignments/:id/submissions
- POST /assignments/submissions/:submissionId/grade
- GET /live-sessions/my-sessions
- POST /live-sessions
- GET /live-sessions/:id
- POST /live-sessions/:id/start
- POST /live-sessions/:id/end
- POST /live-sessions/:id/cancel
- GET /live-sessions/:id/attendance
- POST /live-sessions/:id/recording
- GET /live-sessions/:id/recording
- POST /ai-tools/generate/notes
- POST /ai-tools/generate/quiz
- GET /ai-tools/usage
- GET /ai-tools/history

## Environment Variables
- NEXT_PUBLIC_AGORA_APP_ID - Agora App ID for live video

## Admin Features

### Dashboard (/admin/dashboard)
- Platform metrics overview
- User counts (total, students, instructors, admins)
- Course status (published, draft, archived counts)
- Quiz statistics with pass rates
- AI usage summary (total platform tokens, by instructor)
- Live sessions overview
- Attention alerts (suspended users, draft courses)

### Users (/admin/users, /admin/users/:id)
- User list with search, role filter, status filter
- Pagination support
- Suspend/activate user actions with reason
- User detail page with activity summary:
  - Courses enrolled/completed (for students)
  - Courses created/students enrolled (for instructors)
  - Quiz attempts and average scores
  - Assignments submitted
  - Live sessions attended

### Courses Governance (/admin/courses)
- Course list with status filter
- Force publish draft courses
- Archive published courses
- Republish archived courses
- Delete courses (with reason)
- Read-only inspection

### Quizzes Governance (/admin/quizzes)
- Quiz statistics overview
- Pass rates per quiz
- Low pass rate alerts
- Reset quiz attempts (emergency feature)
  - Requires quiz ID, user ID, and reason

### Live Sessions Oversight (/admin/live-sessions)
- View all sessions by status (Live, Scheduled, Ended, Cancelled)
- Force end live sessions with required reason
- Live sessions highlighted with attendee counts
- Session details with instructor info

### AI Usage Monitoring (/admin/ai)
- Platform-wide token usage statistics
- Per-instructor token and generation counts
- High usage alerts (>100K tokens)
- Disable/enable AI access per instructor
- Reason required for disabling access

### Notifications Broadcast (/admin/notifications)
- Compose and send platform-wide notifications
- Target audience selection (All, Students, Instructors)
- Live preview of notification
- Character limits (100 title, 500 message)
- Recipient count confirmation

### Audit Logs (/admin/audit-logs)
- Immutable record of all admin actions
- Filter by action type
- Pagination support
- Detailed view with metadata
- Admin performer identification
- Timestamp and reason tracking

## Recent Changes
- **Jan 2026**: Added admin live sessions oversight with force end
- **Jan 2026**: Added admin AI usage monitoring with disable controls
- **Jan 2026**: Added admin notifications broadcast feature
- **Jan 2026**: Added admin audit logs viewer
- **Jan 2026**: Added admin dashboard with platform metrics
- **Jan 2026**: Added admin users management with suspend/activate controls
- **Jan 2026**: Added admin courses governance with publish/archive controls
- **Jan 2026**: Added admin quizzes governance with statistics and reset attempts
- **Jan 2026**: Added instructor AI tools with notes/quiz generation and history
- **Jan 2026**: Added instructor live sessions with scheduling, start/end, attendance, recording
- **Jan 2026**: Added instructor assignment grading with submissions list and feedback
- **Jan 2026**: Added instructor quiz builder with MCQ/MULTI_SELECT and leaderboard
- **Jan 2026**: Added instructor course builder with modules and lessons
- **Jan 2026**: Added instructor dashboard with course/quiz stats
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
- Strictly follow backend API documentation
- No auto-publish for AI-generated content
