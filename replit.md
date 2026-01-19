# EduLearn Frontend

## Overview
EduLearn is a modern learning management platform frontend designed to deliver an intuitive and engaging educational experience. Built with Next.js 16, TypeScript, and Tailwind CSS, it aims to provide a robust, scalable, and user-friendly interface for students, instructors, and administrators. The platform supports diverse learning activities including course viewing, live sessions, quizzes, and assignments, alongside comprehensive tools for content creation and administration. Its core purpose is to streamline online education, enhance learning outcomes, and provide powerful management capabilities for educational institutions.

## User Preferences
- Mobile responsiveness is a priority
- Role-based UI enforcement required
- No hardcoded role assumptions
- No cross-role UI leaks
- Published content only for students
- Strictly follow backend API documentation
- No auto-publish for AI-generated content

## System Architecture
The EduLearn frontend is built using Next.js 16 (App Router) with TypeScript for type safety. Styling is managed with Tailwind CSS v4 and UI components are provided by shadcn/ui. State management is handled by TanStack Query (React Query) for efficient data fetching and caching, while Axios serves as the HTTP client. Theming is implemented using `next-themes`, toasts with Sonner, and icons via Lucide React. Real-time video communication for live sessions is integrated using the Agora RTC SDK NG.

The application features a structured routing system with role-based layouts and authentication guards for students, instructors, and administrators.

**Key Features:**

**Student Features:**
- **Dashboard:** Progress overview, upcoming live sessions, notifications, quick links.
- **Course Viewer:** Course lists, progress tracking, module-lesson hierarchy, content types (TEXT, VIDEO, FILE, EMBED).
- **Lesson Viewer:** Navigation, mark complete, progress tracking.
- **Live Sessions:** Join live via Agora, recording playback, attendance tracking.
- **Quizzes:** Timed quizzes, multiple choice/multi-select, results, leaderboard.
- **Assignments:** View instructions, submit text/files, view grades and feedback, resubmission.

**Instructor Features:**
- **Dashboard:** Course, enrollment, quiz, and live session statistics.
- **Course Builder:** Create/edit courses, manage modules and lessons, publish/unpublish.
- **Quiz Builder:** Create/edit quizzes, add questions (MCQ, MULTI_SELECT), manage settings, publish/unpublish.
- **Assignment Grading:** View submissions, grade with scores and feedback, handle resubmissions.
- **Live Sessions Management:** Schedule, start/end/cancel sessions, view attendance, manage recordings.
- **AI Tools:** Generate study notes and quiz questions (preview only), track token usage and history.

**Admin Features:**
- **Dashboard:** Platform metrics, user counts, course/quiz statistics, AI usage summary, alerts.
- **User Management:** List users, filter by role/status, suspend/activate, view user activity.
- **Course Governance:** Manage course status (publish, archive, delete), read-only inspection.
- **Quiz Governance:** Quiz statistics, pass rates, reset attempts.
- **Live Sessions Oversight:** View all sessions, force end sessions, monitor attendance.
- **AI Usage Monitoring:** Track platform and per-instructor token usage, enable/disable AI access.
- **Notifications Broadcast:** Compose and send platform-wide notifications to specific audiences.
- **Audit Logs:** Immutable record of admin actions with filtering and detailed views.

## External Dependencies
- **Next.js 16**: Web framework
- **React**: UI library
- **TypeScript**: Language
- **Tailwind CSS v4**: Styling framework
- **shadcn/ui**: UI component library
- **class-variance-authority**: Utility for managing component variants
- **TanStack Query (React Query)**: Data fetching and state management
- **Axios**: HTTP client
- **next-themes**: Theming solution
- **Sonner**: Toast notifications
- **Lucide React**: Icon library
- **Agora RTC SDK NG**: Real-time video and audio communication for live sessions

## Signup Flow (OTP-based)

### Step 1: Initial Signup (/signup)
- Collect full name, email, password, role selection (Student/Instructor)
- Sends OTP to user's email
- 10-minute OTP expiry

### Step 2: Email Verification (/signup/verify)
- Enter 6-digit OTP code
- Max 5 attempts per OTP
- Resend with 60-second cooldown
- Redirects to profile completion based on role

### Step 3a: Student Profile (/signup/complete-profile/student)
- Optional fields: bio, education level, interests, goals
- On submit: receives auth tokens and redirects to student dashboard

### Step 3b: Instructor Profile (/signup/complete-profile/instructor)
- Required: bio, expertise areas
- Optional: experience, qualifications, LinkedIn URL
- On submit: status set to PENDING, shown waiting screen
- Cannot access instructor dashboard until admin approves

### Instructor Enrollment (/admin/instructors)
- Admin sees pending instructor applications
- View full profile details
- Enroll (approve) or Reject with reason
- On enrollment: instructor can access dashboard
- Notification sent to instructor on decision

### Access Control
- RequireRole component checks user status and enrollmentStatus
- PENDING_PROFILE status redirects to profile completion
- PENDING_ENROLLMENT status or instructors with PENDING enrollmentStatus see "Enrollment Pending" page
- SUSPENDED users are logged out and redirected to login
- Only ACTIVE users with proper role can access protected routes

## Authentication Status Flags
All auth endpoints (login, verify-otp, complete-profile) return consistent flags:
- **requiresProfile**: True if user needs to complete their profile
- **pendingApproval**: True if instructor is awaiting admin approval
- **canAccessDashboard**: True if user has full access to protected routes

## User Status Types
- **ACTIVE**: Full access to dashboard and features
- **PENDING_PROFILE**: Email verified, profile not completed
- **PENDING_ENROLLMENT**: Profile completed, awaiting admin approval (instructors only)
- **SUSPENDED**: Account suspended by admin

## Recent Changes
- **Jan 19, 2026**: Implemented complete authentication flow with status flags
  - OTP verification now sets tokens and redirects based on status flags
  - Login checks profile completion and instructor approval status
  - Added pending approval page for instructors (/pending-approval)
  - RequireRole guard handles all status states with proper redirects
  - Removed userId from URL params (using auth context instead)