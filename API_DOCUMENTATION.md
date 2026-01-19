# LMS Backend API Documentation

## Overview

This document provides complete API documentation for the Learning Management System (LMS) backend. The API follows RESTful conventions and uses JWT for authentication.

**Base URL:** `https://your-domain.com/api/v1`

**API Versioning:** Most endpoints use version 1 (`/api/v1/...`). Some endpoints like auth and health are version-neutral (`/api/...`).

**Authentication:** Most endpoints require a Bearer token in the Authorization header.

```
Authorization: Bearer <access_token>
```

### Endpoint Path Summary

| Module | Path Pattern | Notes |
|--------|--------------|-------|
| Auth | `/api/v1/auth/*` | Public (no auth required) |
| Users | `/api/v1/users` | Admin only |
| Courses | `/api/v1/courses/*` | Version 1 |
| Modules | `/api/v1/courses/:courseId/modules/*` | Nested under courses |
| Lessons | `/api/v1/modules/:moduleId/lessons/*` | Nested under modules |
| Lesson Contents | `/api/v1/lessons/:lessonId/contents/*` | Nested under lessons |
| Progress | `/api/v1/progress/*` | Version 1 |
| Quizzes | `/api/v1/quizzes/*` | Version 1 |
| Assignments | `/api/v1/assignments/*` | Version 1 |
| Notifications | `/api/v1/notifications/*` | Version 1 |
| Live Sessions | `/api/v1/live-sessions/*` | Version 1 |
| AI Tools | `/api/v1/ai-tools/*` | Version 1, Instructor only |
| Analytics | `/api/v1/analytics/*` | Version 1 |
| Storage | `/api/v1/storage/*` | Version 1 |
| Admin | `/api/v1/admin/*` | Version 1, Admin only |
| Health | `/health/*` | No API prefix |

---

## Table of Contents

1. [User Roles & Permissions](#user-roles--permissions)
2. [Authentication](#authentication)
3. [Users](#users)
4. [Courses](#courses)
5. [Modules](#modules)
6. [Lessons](#lessons)
7. [Lesson Contents](#lesson-contents)
8. [Progress Tracking](#progress-tracking)
9. [Quizzes](#quizzes)
10. [Assignments](#assignments)
11. [Notifications](#notifications)
12. [Live Sessions](#live-sessions)
13. [AI Tools](#ai-tools)
14. [Analytics](#analytics)
15. [File Storage](#file-storage)
16. [Admin Management](#admin-management)
17. [Health Checks](#health-checks)

---

## User Roles & Permissions

### Role Hierarchy

| Role | Description | Access Level |
|------|-------------|--------------|
| **ADMIN** | Platform administrator | Full system access, user management, audit logs |
| **INSTRUCTOR** | Course creator/teacher | Create/manage own courses, grade assignments, AI tools |
| **STUDENT** | Learner | Enroll in courses, take quizzes, submit assignments |

### Permission Matrix

| Feature | STUDENT | INSTRUCTOR | ADMIN |
|---------|---------|------------|-------|
| View published courses | Yes | Yes | Yes |
| Create courses | No | Yes | Yes |
| Manage own courses | No | Yes | Yes |
| Manage all courses | No | No | Yes |
| Take quizzes | Yes | No | No |
| Create quizzes | No | Yes | No |
| Submit assignments | Yes | No | No |
| Grade assignments | No | Yes (own courses) | Yes |
| Join live sessions | Yes | Yes | Yes |
| Host live sessions | No | Yes | No |
| Use AI tools | No | Yes | No |
| View analytics | No | Yes (own courses) | Yes |
| Manage users | No | No | Yes |
| Suspend users | No | No | Yes |
| System broadcasts | No | No | Yes |

---

## Authentication

### Authentication Flow Overview

The LMS uses a multi-step authentication flow with email verification and profile completion:

```
1. Sign Up → Sends OTP email (user status: PENDING_VERIFICATION)
2. Verify OTP → User verified (user status: PENDING_PROFILE)
3. Login → Returns tokens + status flags
4. Complete Profile:
   - Students → Immediate ACTIVE status
   - Instructors → PENDING_ENROLLMENT (awaits admin approval)
5. Admin Approval (instructors only) → ACTIVE status
```

### User Status Flow

| Status | Description | Can Access Dashboard |
|--------|-------------|---------------------|
| PENDING_VERIFICATION | Email not verified | No |
| PENDING_PROFILE | Email verified, profile incomplete | No |
| PENDING_ENROLLMENT | Instructor awaiting admin approval | No |
| ACTIVE | Full access | Yes |
| SUSPENDED | Account suspended by admin | No |

---

### Sign Up

Create a new user account. Sends OTP verification email.

```
POST /api/v1/auth/signup
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "fullName": "John Doe",
  "role": "STUDENT"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| email | string | Yes | Valid email address |
| password | string | Yes | 8-128 characters |
| fullName | string | Yes | 1-255 characters |
| role | string | Yes | "STUDENT" or "INSTRUCTOR" only |

**Response (201):**
```json
{
  "message": "Verification code sent to your email",
  "userId": "550e8400-e29b-41d4-a716-446655440000"
}
```

---

### Verify OTP

Verify email with 6-digit OTP code (10-minute expiry, max 5 attempts).

```
POST /api/v1/auth/verify-otp
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "otp": "123456"
}
```

**Response (200):**
```json
{
  "message": "Email verified successfully",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "fullName": "John Doe",
    "role": "STUDENT",
    "status": "PENDING_PROFILE",
    "profileCompleted": false
  },
  "requiresProfile": true,
  "pendingApproval": false,
  "canAccessDashboard": false
}
```

**Error (400) - Invalid/Expired OTP:**
```json
{
  "statusCode": 400,
  "message": "Invalid or expired OTP",
  "error": "BadRequest"
}
```

---

### Resend OTP

Request a new OTP code.

```
POST /api/v1/auth/resend-otp
```

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Response (200):**
```json
{
  "message": "Verification code sent to your email"
}
```

---

### Login

Authenticate and receive access tokens with status flags.

```
POST /api/v1/auth/login
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response (200):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "fullName": "John Doe",
    "role": "STUDENT",
    "status": "ACTIVE",
    "profileCompleted": true
  },
  "requiresProfile": false,
  "pendingApproval": false,
  "canAccessDashboard": true
}
```

**Status Flags Explained:**

| Flag | Description |
|------|-------------|
| requiresProfile | `true` if user needs to complete their profile |
| pendingApproval | `true` if instructor is awaiting admin approval |
| canAccessDashboard | `true` if user has full access to protected routes |

**Error (401):**
```json
{
  "statusCode": 401,
  "message": "Invalid credentials",
  "error": "Unauthorized"
}
```

**Error (403) - Email not verified:**
```json
{
  "statusCode": 403,
  "message": "Please verify your email before logging in",
  "error": "Forbidden"
}
```

---

### Complete Student Profile

Complete profile for students. Transitions status from PENDING_PROFILE to ACTIVE.

```
POST /api/v1/auth/complete-profile/student
```

**Headers:** `Authorization: Bearer <access_token>`

**Request Body:**
```json
{
  "bio": "Computer science student interested in web development",
  "phoneNumber": "+1234567890",
  "location": "San Francisco, CA"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| bio | string | Yes | Short biography (max 500 characters) |
| phoneNumber | string | Yes | Valid phone number |
| location | string | Yes | Location/city |

**Response (200):**
```json
{
  "message": "Profile completed successfully",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "fullName": "John Doe",
    "role": "STUDENT",
    "status": "ACTIVE",
    "profileCompleted": true
  },
  "requiresProfile": false,
  "pendingApproval": false,
  "canAccessDashboard": true
}
```

---

### Complete Instructor Profile

Complete profile for instructors. Transitions status from PENDING_PROFILE to PENDING_ENROLLMENT (requires admin approval).

```
POST /api/v1/auth/complete-profile/instructor
```

**Headers:** `Authorization: Bearer <access_token>`

**Request Body:**
```json
{
  "bio": "10 years of software engineering experience",
  "phoneNumber": "+1234567890",
  "location": "New York, NY",
  "expertise": "Full-stack Web Development, Cloud Architecture",
  "qualifications": "PhD in Computer Science, AWS Certified Solutions Architect"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| bio | string | Yes | Short biography (max 500 characters) |
| phoneNumber | string | Yes | Valid phone number |
| location | string | Yes | Location/city |
| expertise | string | Yes | Area(s) of expertise |
| qualifications | string | Yes | Professional qualifications/certifications |

**Response (200):**
```json
{
  "message": "Profile submitted for review. An administrator will review your application.",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "instructor@example.com",
    "fullName": "Jane Smith",
    "role": "INSTRUCTOR",
    "status": "PENDING_ENROLLMENT",
    "profileCompleted": true
  },
  "requiresProfile": false,
  "pendingApproval": true,
  "canAccessDashboard": false
}
```

---

### Get Current User

Get the current authenticated user's profile and status.

```
GET /api/v1/auth/me
```

**Headers:** `Authorization: Bearer <access_token>`

**Response (200):**
```json
{
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "fullName": "John Doe",
    "role": "STUDENT",
    "status": "ACTIVE",
    "profileCompleted": true,
    "bio": "Computer science student",
    "phoneNumber": "+1234567890",
    "location": "San Francisco, CA"
  },
  "requiresProfile": false,
  "pendingApproval": false,
  "canAccessDashboard": true
}
```

---

### Refresh Token

Get a new access token using refresh token.

```
POST /auth/refresh
```

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### Logout

Invalidate the current session.

```
POST /auth/logout
```

**Headers:** `Authorization: Bearer <access_token>`

**Response (200):**
```json
{
  "message": "Logged out successfully"
}
```

---

### Protected Routes

All dashboard routes (courses, modules, lessons, quizzes, assignments, analytics, etc.) require:
1. Valid JWT token
2. Appropriate role permissions
3. **ACTIVE user status** (profile completed and approved)

**403 Errors for Non-Active Users:**

If a user tries to access protected routes without ACTIVE status, they receive a 403 Forbidden error:

**Profile Incomplete (PENDING_PROFILE):**
```json
{
  "statusCode": 403,
  "message": "Please complete your profile before accessing this resource",
  "error": "ForbiddenException"
}
```

**Pending Admin Approval (PENDING_ENROLLMENT):**
```json
{
  "statusCode": 403,
  "message": "Your account is pending admin approval. Please wait for an administrator to review your application.",
  "error": "ForbiddenException"
}
```

**Account Suspended (SUSPENDED):**
```json
{
  "statusCode": 403,
  "message": "Your account has been suspended. Please contact support for assistance.",
  "error": "ForbiddenException"
}
```

---

## Users

### List Users (ADMIN Only)

Note: For comprehensive user management with filters/pagination, use the Admin endpoint `/admin/users`.

```
GET /users
```

**Headers:** `Authorization: Bearer <admin_token>`

**Response (200):**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "fullName": "John Doe",
    "role": "STUDENT",
    "status": "ACTIVE",
    "createdAt": "2024-01-15T10:30:00Z"
  }
]
```

---

## Courses

### Create Course (INSTRUCTOR/ADMIN)

```
POST /courses
```

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "title": "Introduction to TypeScript",
  "description": "Learn TypeScript from basics to advanced concepts"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| title | string | Yes | 1-255 characters |
| description | string | No | Up to 5000 characters |

**Response (201):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Introduction to TypeScript",
  "description": "Learn TypeScript from basics to advanced concepts",
  "instructorId": "660e8400-e29b-41d4-a716-446655440000",
  "status": "DRAFT",
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:30:00Z"
}
```

---

### List Courses

```
GET /courses
```

**Query Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| page | number | 1 | Page number |
| limit | number | 20 | Items per page (max 100) |
| status | string | - | Filter by status: DRAFT, PUBLISHED, ARCHIVED |
| search | string | - | Search in title/description |

**Response (200):**
```json
{
  "courses": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "Introduction to TypeScript",
      "description": "Learn TypeScript from basics to advanced concepts",
      "instructorId": "660e8400-e29b-41d4-a716-446655440000",
      "status": "PUBLISHED",
      "createdAt": "2024-01-15T10:30:00Z",
      "updatedAt": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "totalPages": 3
  }
}
```

---

### Get Course by ID

```
GET /courses/:id
```

**Response (200):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Introduction to TypeScript",
  "description": "Learn TypeScript from basics to advanced concepts",
  "instructorId": "660e8400-e29b-41d4-a716-446655440000",
  "status": "PUBLISHED",
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:30:00Z"
}
```

---

### Get Course Hierarchy

Get complete course structure with modules and lessons.

```
GET /courses/:id/hierarchy
```

**Response (200):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Introduction to TypeScript",
  "description": "Learn TypeScript from basics to advanced concepts",
  "status": "PUBLISHED",
  "modules": [
    {
      "id": "770e8400-e29b-41d4-a716-446655440000",
      "title": "Getting Started",
      "orderIndex": 1,
      "lessons": [
        {
          "id": "880e8400-e29b-41d4-a716-446655440000",
          "title": "Installing TypeScript",
          "type": "TEXT",
          "orderIndex": 1
        }
      ]
    }
  ]
}
```

---

### Update Course (Owner/ADMIN)

```
PUT /courses/:id
```

**Request Body:**
```json
{
  "title": "Updated Course Title",
  "description": "Updated description",
  "status": "PUBLISHED"
}
```

| Field | Type | Description |
|-------|------|-------------|
| title | string | New title (optional) |
| description | string | New description (optional) |
| status | string | DRAFT, PUBLISHED, or ARCHIVED (optional) |

**Response (200):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Updated Course Title",
  "description": "Updated description",
  "status": "PUBLISHED",
  "updatedAt": "2024-01-16T10:30:00Z"
}
```

---

### Delete Course (Owner/ADMIN)

```
DELETE /courses/:id
```

**Response (200):**
```json
{
  "message": "Course deleted successfully"
}
```

---

## Modules

Modules are nested under courses. All module endpoints use the course ID in the path.

### Create Module (INSTRUCTOR/ADMIN)

```
POST /courses/:courseId/modules
```

**Request Body:**
```json
{
  "title": "Getting Started",
  "description": "Introduction to the course",
  "orderIndex": 1
}
```

**Response (201):**
```json
{
  "id": "770e8400-e29b-41d4-a716-446655440000",
  "courseId": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Getting Started",
  "description": "Introduction to the course",
  "orderIndex": 1,
  "createdAt": "2024-01-15T10:30:00Z"
}
```

---

### List Modules by Course

```
GET /courses/:courseId/modules
```

**Response (200):**
```json
{
  "modules": [
    {
      "id": "770e8400-e29b-41d4-a716-446655440000",
      "title": "Getting Started",
      "orderIndex": 1
    }
  ]
}
```

---

### Get Module by ID

```
GET /courses/:courseId/modules/:id
```

---

### Update Module

```
PUT /courses/:courseId/modules/:id
```

**Request Body:**
```json
{
  "title": "Updated Module Title",
  "orderIndex": 2
}
```

---

### Delete Module

```
DELETE /courses/:courseId/modules/:id
```

Deleting a module auto-reorders remaining modules.

---

## Lessons

Lessons are nested under modules. All lesson endpoints use the module ID in the path.

### Create Lesson (INSTRUCTOR/ADMIN)

```
POST /modules/:moduleId/lessons
```

**Request Body:**
```json
{
  "title": "Installing TypeScript",
  "type": "TEXT",
  "orderIndex": 1
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| title | string | Yes | Lesson title |
| type | string | Yes | TEXT, VIDEO, QUIZ, or ASSIGNMENT |
| orderIndex | number | No | Position in module |

**Response (201):**
```json
{
  "id": "880e8400-e29b-41d4-a716-446655440000",
  "moduleId": "770e8400-e29b-41d4-a716-446655440000",
  "title": "Installing TypeScript",
  "type": "TEXT",
  "orderIndex": 1,
  "createdAt": "2024-01-15T10:30:00Z"
}
```

---

### List Lessons by Module

```
GET /modules/:moduleId/lessons
```

---

### Get Lesson by ID

```
GET /modules/:moduleId/lessons/:id
```

---

### Update Lesson

```
PUT /modules/:moduleId/lessons/:id
```

**Request Body:**
```json
{
  "title": "Updated Lesson Title",
  "type": "VIDEO",
  "orderIndex": 2
}
```

---

### Delete Lesson

```
DELETE /modules/:moduleId/lessons/:id
```

---

## Lesson Contents

Lessons support content versioning with drafts and a single published version.

### Create Content Version (INSTRUCTOR/ADMIN)

```
POST /lessons/:lessonId/contents
```

**Request Body:**
```json
{
  "contentType": "TEXT",
  "body": "This is the lesson content in markdown format...",
  "videoUrl": null,
  "duration": null
}
```

| Field | Type | Description |
|-------|------|-------------|
| contentType | string | TEXT, VIDEO, EMBEDDED |
| body | string | Text/markdown content (optional) |
| videoUrl | string | Video URL for VIDEO type (optional) |
| duration | number | Duration in seconds (optional) |

**Response (201):**
```json
{
  "id": "990e8400-e29b-41d4-a716-446655440000",
  "lessonId": "880e8400-e29b-41d4-a716-446655440000",
  "version": 1,
  "contentType": "TEXT",
  "body": "This is the lesson content...",
  "isPublished": false,
  "createdAt": "2024-01-15T10:30:00Z"
}
```

---

### List Content Versions

```
GET /lessons/:lessonId/contents
```

Returns all versions (drafts and published) for the lesson.

---

### Publish Content Version

```
POST /lessons/:lessonId/contents/:id/publish
```

Publishes a specific version. Only one version can be published at a time (previous is automatically unpublished).

**Response (200):**
```json
{
  "id": "990e8400-e29b-41d4-a716-446655440000",
  "isPublished": true,
  "publishedAt": "2024-01-15T11:00:00Z"
}
```

---

### Delete Content Version

```
DELETE /lessons/:lessonId/contents/:id
```

Cannot delete the currently published version.

---

## Progress Tracking

### Update Lesson Progress (STUDENT)

```
PUT /progress/lessons/:lessonId
```

**Request Body:**
```json
{
  "status": "COMPLETED",
  "timeSpentSeconds": 300
}
```

| Field | Type | Description |
|-------|------|-------------|
| status | string | NOT_STARTED, IN_PROGRESS, COMPLETED |
| timeSpentSeconds | number | Time spent on lesson |

**Response (200):**
```json
{
  "lessonId": "880e8400-e29b-41d4-a716-446655440000",
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "status": "COMPLETED",
  "timeSpentSeconds": 300,
  "completedAt": "2024-01-15T11:30:00Z"
}
```

---

### Get Lesson Progress

```
GET /progress/lessons/:lessonId
```

**Response (200):**
```json
{
  "lessonId": "880e8400-e29b-41d4-a716-446655440000",
  "status": "COMPLETED",
  "timeSpentSeconds": 300,
  "completedAt": "2024-01-15T11:30:00Z"
}
```

---

### Get Course Progress

```
GET /progress/courses/:courseId
```

**Response (200):**
```json
{
  "courseId": "550e8400-e29b-41d4-a716-446655440000",
  "completionPercentage": 45.5,
  "completedLessons": 5,
  "totalLessons": 11,
  "timeSpentSeconds": 3600
}
```

---

### Get All My Course Progress

```
GET /progress/my-courses
```

**Response (200):**
```json
{
  "courses": [
    {
      "courseId": "550e8400-e29b-41d4-a716-446655440000",
      "courseTitle": "Introduction to TypeScript",
      "completionPercentage": 45.5,
      "lastAccessedAt": "2024-01-15T11:30:00Z"
    }
  ]
}
```

---

## Quizzes

### Create Quiz (INSTRUCTOR)

```
POST /quizzes
```

**Request Body:**
```json
{
  "courseId": "550e8400-e29b-41d4-a716-446655440000",
  "lessonId": "880e8400-e29b-41d4-a716-446655440000",
  "title": "TypeScript Basics Quiz",
  "description": "Test your understanding of TypeScript fundamentals",
  "quizType": "GRADED",
  "timeLimitSeconds": 1800,
  "maxAttempts": 3
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| courseId | UUID | Yes | Associated course |
| lessonId | UUID | No | Associated lesson (optional) |
| title | string | Yes | Quiz title |
| description | string | No | Quiz description |
| quizType | string | No | PRACTICE or GRADED (default: GRADED) |
| timeLimitSeconds | number | No | Time limit (0 = unlimited) |
| maxAttempts | number | No | Max attempts allowed (default: unlimited) |

**Response (201):**
```json
{
  "id": "aa0e8400-e29b-41d4-a716-446655440000",
  "courseId": "550e8400-e29b-41d4-a716-446655440000",
  "title": "TypeScript Basics Quiz",
  "quizType": "GRADED",
  "isPublished": false,
  "createdAt": "2024-01-15T10:30:00Z"
}
```

---

### List Quizzes by Course

```
GET /quizzes/course/:courseId
```

---

### Get Quiz Details

```
GET /quizzes/:id
```

**Response (200):**
```json
{
  "id": "aa0e8400-e29b-41d4-a716-446655440000",
  "title": "TypeScript Basics Quiz",
  "description": "Test your understanding",
  "quizType": "GRADED",
  "timeLimitSeconds": 1800,
  "maxAttempts": 3,
  "isPublished": true,
  "questions": [
    {
      "id": "bb0e8400-e29b-41d4-a716-446655440000",
      "questionText": "What is TypeScript?",
      "questionType": "MCQ",
      "options": ["A JavaScript superset", "A database", "An OS", "A browser"],
      "points": 10,
      "orderIndex": 1
    }
  ]
}
```

---

### Add Question to Quiz (INSTRUCTOR)

```
POST /quizzes/:id/questions
```

**Request Body:**
```json
{
  "questionText": "What is TypeScript?",
  "questionType": "MCQ",
  "options": ["A JavaScript superset", "A database", "An OS", "A browser"],
  "correctAnswer": "A JavaScript superset",
  "points": 10,
  "orderIndex": 1
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| questionText | string | Yes | The question |
| questionType | string | Yes | MCQ or MULTI_SELECT |
| options | string[] | Yes | Answer options |
| correctAnswer | string/string[] | Yes | Correct answer(s) |
| points | number | No | Points for correct answer (default: 1) |
| orderIndex | number | No | Question order |

For **MCQ**: `correctAnswer` is a single string
For **MULTI_SELECT**: `correctAnswer` is an array of strings

---

### Update Question

```
PUT /quizzes/:id/questions/:questionId
```

---

### Delete Question

```
DELETE /quizzes/:id/questions/:questionId
```

---

### Publish Quiz

```
POST /quizzes/:id/publish
```

---

### Unpublish Quiz

```
POST /quizzes/:id/unpublish
```

---

### Start Quiz Attempt (STUDENT)

```
POST /quizzes/:id/attempts
```

**Response (201):**
```json
{
  "attemptId": "cc0e8400-e29b-41d4-a716-446655440000",
  "quizId": "aa0e8400-e29b-41d4-a716-446655440000",
  "startedAt": "2024-01-15T14:00:00Z",
  "expiresAt": "2024-01-15T14:30:00Z",
  "questions": [
    {
      "id": "bb0e8400-e29b-41d4-a716-446655440000",
      "questionText": "What is TypeScript?",
      "questionType": "MCQ",
      "options": ["A JavaScript superset", "A database", "An OS", "A browser"],
      "orderIndex": 1
    }
  ]
}
```

Note: `correctAnswer` is NOT included in the response.

---

### Submit Quiz Attempt (STUDENT)

```
POST /quizzes/attempts/:attemptId/submit
```

**Request Body:**
```json
{
  "answers": [
    {
      "questionId": "bb0e8400-e29b-41d4-a716-446655440000",
      "answer": "A JavaScript superset"
    },
    {
      "questionId": "dd0e8400-e29b-41d4-a716-446655440000",
      "answer": ["Option A", "Option C"]
    }
  ]
}
```

**Response (200):**
```json
{
  "attemptId": "cc0e8400-e29b-41d4-a716-446655440000",
  "score": 85,
  "totalPoints": 100,
  "earnedPoints": 85,
  "passed": true,
  "submittedAt": "2024-01-15T14:25:00Z",
  "results": [
    {
      "questionId": "bb0e8400-e29b-41d4-a716-446655440000",
      "isCorrect": true,
      "earnedPoints": 10,
      "correctAnswer": "A JavaScript superset"
    }
  ]
}
```

---

### Get Attempt Details

```
GET /quizzes/attempts/:attemptId
```

---

### Get My Attempts for Quiz

```
GET /quizzes/:id/my-attempts
```

---

### Get Quiz Leaderboard

```
GET /quizzes/:id/leaderboard
```

**Response (200):**
```json
{
  "leaderboard": [
    {
      "rank": 1,
      "userId": "550e8400-e29b-41d4-a716-446655440000",
      "fullName": "John Doe",
      "score": 95,
      "completedAt": "2024-01-15T14:25:00Z"
    }
  ]
}
```

---

## Assignments

### Create Assignment (INSTRUCTOR)

```
POST /assignments
```

**Request Body:**
```json
{
  "lessonId": "880e8400-e29b-41d4-a716-446655440000",
  "title": "Build a REST API",
  "instructions": "Create a REST API using Node.js and Express...",
  "maxPoints": 100,
  "dueDate": "2024-02-01T23:59:59Z",
  "allowResubmission": true
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| lessonId | UUID | Yes | Associated lesson |
| title | string | Yes | Assignment title |
| instructions | string | No | Detailed instructions |
| maxPoints | number | No | Maximum points (1-1000, default: 100) |
| dueDate | ISO date | No | Submission deadline |
| allowResubmission | boolean | No | Allow multiple submissions (default: false) |

---

### Get Assignment

```
GET /assignments/:id
```

---

### Submit Assignment (STUDENT)

```
POST /assignments/:id/submissions
```

**Request Body:**
```json
{
  "textContent": "Here is my solution...",
  "fileUrls": ["https://storage.example.com/file1.pdf"]
}
```

| Field | Type | Description |
|-------|------|-------------|
| textContent | string | Text submission (optional) |
| fileUrls | string[] | Array of file URLs from storage (optional) |

At least one of `textContent` or `fileUrls` is required.

**Response (201):**
```json
{
  "id": "ee0e8400-e29b-41d4-a716-446655440000",
  "assignmentId": "ff0e8400-e29b-41d4-a716-446655440000",
  "studentId": "550e8400-e29b-41d4-a716-446655440000",
  "textContent": "Here is my solution...",
  "status": "SUBMITTED",
  "submittedAt": "2024-01-20T10:30:00Z"
}
```

---

### Get Assignment Submissions (INSTRUCTOR)

```
GET /assignments/:id/submissions
```

Returns all student submissions for an assignment.

---

### Get My Submissions (STUDENT)

```
GET /assignments/:id/my-submissions
```

---

### Grade Submission (INSTRUCTOR)

```
POST /assignments/submissions/:submissionId/grade
```

**Request Body:**
```json
{
  "score": 85,
  "feedback": "Great work! Consider adding more error handling."
}
```

**Response (200):**
```json
{
  "id": "ee0e8400-e29b-41d4-a716-446655440000",
  "score": 85,
  "feedback": "Great work! Consider adding more error handling.",
  "gradedAt": "2024-01-21T14:00:00Z",
  "gradedBy": "660e8400-e29b-41d4-a716-446655440000"
}
```

---

## Notifications

### Get My Notifications

```
GET /notifications
```

**Query Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| page | number | 1 | Page number |
| limit | number | 20 | Items per page |
| unreadOnly | boolean | false | Filter unread only |

**Response (200):**
```json
{
  "notifications": [
    {
      "id": "gg0e8400-e29b-41d4-a716-446655440000",
      "type": "GRADE_POSTED",
      "title": "Assignment Graded",
      "message": "Your assignment 'Build a REST API' has been graded.",
      "isRead": false,
      "createdAt": "2024-01-21T14:00:00Z",
      "payload": {
        "assignmentId": "ff0e8400-e29b-41d4-a716-446655440000",
        "score": 85
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 5
  }
}
```

---

### Get Unread Count

```
GET /notifications/unread-count
```

**Response (200):**
```json
{
  "unreadCount": 3
}
```

---

### Mark Single as Read

```
POST /notifications/:id/read
```

---

### Mark Multiple as Read

```
POST /notifications/mark-read
```

**Request Body:**
```json
{
  "notificationIds": [
    "gg0e8400-e29b-41d4-a716-446655440000",
    "hh0e8400-e29b-41d4-a716-446655440000"
  ]
}
```

---

### Mark All as Read

```
POST /notifications/mark-all-read
```

---

### Delete Notification

```
DELETE /notifications/:id
```

---

## Live Sessions

### Create Live Session (INSTRUCTOR)

```
POST /live-sessions
```

**Request Body:**
```json
{
  "courseId": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Live Q&A Session",
  "description": "Weekly Q&A for TypeScript questions",
  "scheduledStart": "2024-01-25T14:00:00Z"
}
```

**Response (201):**
```json
{
  "id": "ii0e8400-e29b-41d4-a716-446655440000",
  "courseId": "550e8400-e29b-41d4-a716-446655440000",
  "instructorId": "660e8400-e29b-41d4-a716-446655440000",
  "title": "Live Q&A Session",
  "status": "SCHEDULED",
  "scheduledStart": "2024-01-25T14:00:00Z",
  "channelName": "session_ii0e8400..."
}
```

---

### Get Upcoming Sessions

```
GET /live-sessions/upcoming
```

Returns upcoming scheduled sessions for enrolled courses.

---

### Get Sessions by Course

```
GET /live-sessions/course/:courseId
```

---

### Get My Sessions (INSTRUCTOR)

```
GET /live-sessions/my-sessions
```

---

### Get Session Details

```
GET /live-sessions/:id
```

---

### Start Session (INSTRUCTOR)

```
POST /live-sessions/:id/start
```

**Response (200):**
```json
{
  "id": "ii0e8400-e29b-41d4-a716-446655440000",
  "status": "LIVE",
  "actualStart": "2024-01-25T14:00:00Z",
  "agoraToken": "007eJxTYBBZ..."
}
```

---

### End Session (INSTRUCTOR)

```
POST /live-sessions/:id/end
```

---

### Cancel Session (INSTRUCTOR)

```
POST /live-sessions/:id/cancel
```

---

### Join Session (STUDENT)

```
POST /live-sessions/:id/join
```

**Response (200):**
```json
{
  "agoraToken": "007eJxTYBBZ...",
  "channelName": "session_ii0e8400...",
  "uid": 12345
}
```

---

### Leave Session

```
POST /live-sessions/:id/leave
```

Records attendance duration.

---

### Get Session Attendance (INSTRUCTOR)

```
GET /live-sessions/:id/attendance
```

**Response (200):**
```json
{
  "attendance": [
    {
      "userId": "550e8400-e29b-41d4-a716-446655440000",
      "fullName": "John Doe",
      "joinedAt": "2024-01-25T14:05:00Z",
      "leftAt": "2024-01-25T15:00:00Z",
      "durationMinutes": 55
    }
  ]
}
```

---

### Get Session Stats (INSTRUCTOR)

```
GET /live-sessions/:id/stats
```

**Response (200):**
```json
{
  "sessionId": "ii0e8400-e29b-41d4-a716-446655440000",
  "totalAttendees": 25,
  "averageDurationMinutes": 48,
  "peakAttendees": 30
}
```

---

### Set Recording Info (INSTRUCTOR)

```
POST /live-sessions/:id/recording
```

**Request Body:**
```json
{
  "recordingUrl": "https://storage.example.com/recordings/session.mp4",
  "resourceId": "resource123",
  "sid": "sid456"
}
```

---

### Get Recording (Enrolled Users)

```
GET /live-sessions/:id/recording
```

---

## AI Tools (INSTRUCTOR Only)

### Generate Notes

```
POST /ai-tools/generate/notes
```

**Request Body:**
```json
{
  "topic": "TypeScript Generics",
  "context": "For intermediate developers familiar with basic types",
  "lessonId": "880e8400-e29b-41d4-a716-446655440000",
  "difficulty": "INTERMEDIATE",
  "maxTokens": 2000
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| topic | string | Yes | Topic for notes (max 5000 chars) |
| context | string | No | Additional context (max 10000 chars) |
| lessonId | UUID | No | Link to specific lesson |
| difficulty | string | No | BEGINNER, INTERMEDIATE, ADVANCED |
| maxTokens | number | No | 100-4000 (default: 1000) |

**Response (201):**
```json
{
  "generationId": "jj0e8400-e29b-41d4-a716-446655440000",
  "notes": {
    "title": "Understanding TypeScript Generics",
    "summary": "Generics enable creating reusable components...",
    "sections": [
      {
        "heading": "What are Generics?",
        "content": "Generics provide a way to...",
        "keyPoints": ["Type safety", "Code reuse", "Flexibility"]
      }
    ],
    "keyTerms": [
      {
        "term": "Type Parameter",
        "definition": "A placeholder for a type..."
      }
    ]
  },
  "tokensUsed": 850,
  "model": "gpt-4",
  "createdAt": "2024-01-15T10:30:00Z"
}
```

---

### Generate Quiz Questions

```
POST /ai-tools/generate/quiz
```

**Request Body:**
```json
{
  "topic": "TypeScript Generics",
  "context": "Based on the lesson about generics",
  "questionCount": 5,
  "difficulty": "INTERMEDIATE",
  "questionTypes": ["MCQ", "MULTI_SELECT"]
}
```

**Response (201):**
```json
{
  "generationId": "kk0e8400-e29b-41d4-a716-446655440000",
  "questions": [
    {
      "questionText": "What is the primary purpose of generics?",
      "questionType": "MCQ",
      "options": ["Type safety", "Performance", "Styling", "Routing"],
      "correctAnswer": "Type safety",
      "explanation": "Generics provide type safety while maintaining flexibility..."
    }
  ],
  "tokensUsed": 650,
  "model": "gpt-4"
}
```

---

### List My AI Generations

```
GET /ai-tools/generations
```

---

### Get Generation Details

```
GET /ai-tools/generations/:id
```

---

### Apply Generation to Lesson

```
POST /ai-tools/generations/:id/apply
```

Publishes AI-generated content to a lesson.

---

### Delete Generation

```
DELETE /ai-tools/generations/:id
```

---

### Get My AI Usage

```
GET /ai-tools/usage
```

**Response (200):**
```json
{
  "totalTokensUsed": 15000,
  "totalGenerations": 12,
  "breakdown": {
    "notes": { "count": 8, "tokens": 10000 },
    "quiz": { "count": 4, "tokens": 5000 }
  }
}
```

---

## Analytics (INSTRUCTOR/ADMIN)

### Quiz Performance Analytics

```
GET /analytics/quizzes
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| courseId | UUID | Filter by course (optional) |
| startDate | ISO date | Start of date range |
| endDate | ISO date | End of date range |

**Response (200):**
```json
{
  "quizzes": [
    {
      "quizId": "aa0e8400-e29b-41d4-a716-446655440000",
      "title": "TypeScript Basics Quiz",
      "totalAttempts": 150,
      "averageScore": 78.5,
      "passRate": 85.3,
      "passThreshold": 60
    }
  ]
}
```

---

### Lesson Drop-off Analytics

```
GET /analytics/courses/:courseId/lesson-dropoff
```

**Response (200):**
```json
{
  "courseId": "550e8400-e29b-41d4-a716-446655440000",
  "lessons": [
    {
      "lessonId": "880e8400-e29b-41d4-a716-446655440000",
      "title": "Installing TypeScript",
      "orderIndex": 1,
      "startedCount": 100,
      "completedCount": 95,
      "dropoffRate": 5.0
    }
  ]
}
```

---

### Course Completion Analytics

```
GET /analytics/courses/completion
```

**Response (200):**
```json
{
  "courses": [
    {
      "courseId": "550e8400-e29b-41d4-a716-446655440000",
      "title": "Introduction to TypeScript",
      "totalEnrolled": 200,
      "completedCount": 45,
      "completionRate": 22.5,
      "averageProgress": 58.3
    }
  ]
}
```

---

### Live Session Attendance Analytics

```
GET /analytics/attendance
```

**Response (200):**
```json
{
  "sessions": [
    {
      "sessionId": "ii0e8400-e29b-41d4-a716-446655440000",
      "title": "Live Q&A Session",
      "scheduledStart": "2024-01-25T14:00:00Z",
      "totalInvited": 200,
      "totalAttended": 150,
      "attendanceRate": 75.0,
      "averageDurationMinutes": 48
    }
  ]
}
```

---

## File Storage

### Get Upload URL

```
POST /storage/upload-url
```

**Request Body:**
```json
{
  "fileName": "assignment.pdf",
  "contentType": "application/pdf"
}
```

**Response (200):**
```json
{
  "uploadUrl": "https://s3.amazonaws.com/bucket/path?signature...",
  "objectPath": "uploads/user123/assignment.pdf",
  "expiresIn": 3600
}
```

Use the `uploadUrl` with a PUT request to upload the file directly.

---

### Get Download URL

```
POST /storage/download-url
```

**Request Body:**
```json
{
  "objectPath": "uploads/user123/assignment.pdf"
}
```

**Response (200):**
```json
{
  "downloadUrl": "https://s3.amazonaws.com/bucket/path?signature...",
  "expiresIn": 3600
}
```

---

### Get Download URL (GET method)

```
GET /storage/download-url/:objectPath
```

---

### Storage Status

```
GET /storage/status
```

---

## Admin Management (ADMIN Only)

All admin endpoints require ADMIN role.

### List All Users

```
GET /admin/users
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| page | number | Page number (default: 1) |
| limit | number | Items per page (default: 20) |
| role | string | Filter by ADMIN, INSTRUCTOR, STUDENT |
| status | string | Filter by PENDING_PROFILE, PENDING_ENROLLMENT, ACTIVE, SUSPENDED |
| search | string | Search by email or name |

**Response (200):**
```json
{
  "users": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "user@example.com",
      "fullName": "John Doe",
      "role": "STUDENT",
      "status": "ACTIVE",
      "lastLoginAt": "2024-01-20T10:00:00Z",
      "createdAt": "2024-01-01T10:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  }
}
```

---

### Update User Status

Change a user's status. This endpoint is used for:
- **Approving instructors**: Change status from `PENDING_ENROLLMENT` to `ACTIVE`
- **Suspending users**: Change status from `ACTIVE` to `SUSPENDED`
- **Reactivating users**: Change status from `SUSPENDED` to `ACTIVE`

```
PUT /admin/users/:id/status
```

**Request Body:**
```json
{
  "status": "ACTIVE",
  "reason": "Instructor application approved"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| status | string | Yes | ACTIVE, SUSPENDED, or PENDING_ENROLLMENT |
| reason | string | No | Reason for status change |

**Instructor Approval Example:**
```json
{
  "status": "ACTIVE",
  "reason": "Instructor credentials verified"
}
```

**User Suspension Example:**
```json
{
  "status": "SUSPENDED",
  "reason": "Violation of terms of service"
}
```

**Response (200):**
```json
{
  "message": "User status changed to ACTIVE",
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "status": "ACTIVE"
}
```

**Note:** When an instructor's status is changed to ACTIVE, they receive a notification and can immediately access the dashboard.

---

### Get User Activity Summary

```
GET /admin/users/:id/activity
```

**Response (200):**
```json
{
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "student@example.com",
    "role": "STUDENT"
  },
  "activity": {
    "coursesEnrolled": 5,
    "coursesCompleted": 2,
    "quizAttempts": 15,
    "averageQuizScore": 78.5,
    "assignmentsSubmitted": 8,
    "liveSessionsAttended": 12,
    "lastActiveAt": "2024-01-20T10:00:00Z"
  }
}
```

---

### List All Courses (Admin View)

```
GET /admin/courses
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| page | number | Page number |
| limit | number | Items per page |
| status | string | DRAFT, PUBLISHED, ARCHIVED |

**Response (200):**
```json
{
  "courses": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "Introduction to TypeScript",
      "status": "PUBLISHED",
      "instructor": {
        "id": "660e8400-e29b-41d4-a716-446655440000",
        "email": "instructor@example.com",
        "fullName": "Jane Smith"
      },
      "createdAt": "2024-01-01T10:00:00Z"
    }
  ],
  "pagination": { ... }
}
```

---

### Force Course State Change

```
PUT /admin/courses/:id/status
```

**Request Body:**
```json
{
  "status": "ARCHIVED",
  "reason": "Course content outdated"
}
```

---

### Delete Course (Admin Override)

```
DELETE /admin/courses/:id
```

**Request Body:**
```json
{
  "reason": "Requested by legal department"
}
```

---

### Get Quiz Statistics

```
GET /admin/quizzes/statistics
```

**Response (200):**
```json
{
  "totalQuizzes": 45,
  "totalAttempts": 1500,
  "averagePassRate": 72.5,
  "passThreshold": 60,
  "quizzes": [
    {
      "quizId": "aa0e8400-e29b-41d4-a716-446655440000",
      "title": "TypeScript Basics",
      "attempts": 150,
      "passRate": 85.3
    }
  ]
}
```

---

### Reset Quiz Attempts (Emergency)

```
POST /admin/quizzes/reset-attempts
```

**Request Body:**
```json
{
  "quizId": "aa0e8400-e29b-41d4-a716-446655440000",
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "reason": "Technical issue during exam"
}
```

---

### View Assignment Submissions (Read-Only)

```
GET /admin/assignments/:id/submissions
```

---

### List All Live Sessions

```
GET /admin/live-sessions
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| status | string | SCHEDULED, LIVE, ENDED, CANCELLED |

**Response (200):**
```json
{
  "sessions": [
    {
      "id": "ii0e8400-e29b-41d4-a716-446655440000",
      "title": "Live Q&A Session",
      "status": "LIVE",
      "instructor": {
        "email": "instructor@example.com",
        "fullName": "Jane Smith"
      },
      "attendanceCount": 25,
      "scheduledStart": "2024-01-25T14:00:00Z"
    }
  ]
}
```

---

### Force End Live Session

```
POST /admin/live-sessions/:id/force-end
```

**Request Body:**
```json
{
  "reason": "Emergency maintenance"
}
```

---

### Broadcast Notification

```
POST /admin/notifications/broadcast
```

**Request Body:**
```json
{
  "title": "System Maintenance",
  "message": "The system will be down for maintenance tonight from 2-4 AM.",
  "target": "ALL"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| title | string | Yes | Notification title |
| message | string | Yes | Notification message |
| target | string | Yes | ALL, INSTRUCTORS, or STUDENTS |

**Response (201):**
```json
{
  "message": "Broadcast sent successfully",
  "recipientCount": 150
}
```

---

### Get AI Usage by Instructor

```
GET /admin/ai/usage
```

**Response (200):**
```json
{
  "instructors": [
    {
      "instructorId": "660e8400-e29b-41d4-a716-446655440000",
      "email": "instructor@example.com",
      "fullName": "Jane Smith",
      "totalTokens": 25000,
      "generationCount": 20,
      "aiDisabled": false
    }
  ],
  "totalPlatformTokens": 150000
}
```

---

### Toggle AI Access for Instructor

```
PUT /admin/ai/instructors/:id/access
```

**Request Body:**
```json
{
  "enabled": false,
  "reason": "Exceeded usage limits"
}
```

---

### Get Audit Logs

```
GET /admin/audit-logs
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| page | number | Page number |
| limit | number | Items per page |
| action | string | Filter by action type |
| adminId | UUID | Filter by admin |

**Response (200):**
```json
{
  "logs": [
    {
      "id": "ll0e8400-e29b-41d4-a716-446655440000",
      "adminId": "mm0e8400-e29b-41d4-a716-446655440000",
      "admin": {
        "email": "admin@example.com",
        "fullName": "Admin User"
      },
      "action": "USER_SUSPENDED",
      "targetType": "USER",
      "targetId": "550e8400-e29b-41d4-a716-446655440000",
      "reason": "Violation of terms",
      "metadata": {
        "previousStatus": "ACTIVE",
        "newStatus": "SUSPENDED"
      },
      "createdAt": "2024-01-20T10:00:00Z"
    }
  ],
  "pagination": { ... }
}
```

**Action Types:**
- USER_SUSPENDED
- USER_ACTIVATED
- COURSE_STATE_CHANGED
- COURSE_DELETED
- QUIZ_ATTEMPTS_RESET
- LIVE_SESSION_FORCE_ENDED
- BROADCAST_NOTIFICATION
- AI_ACCESS_DISABLED
- AI_ACCESS_ENABLED

---

## Health Checks

Health endpoints are version-neutral and have no API prefix.

### Full Health Check

```
GET /health
```

**Response (200):**
```json
{
  "status": "ok",
  "info": {
    "memory_heap": { "status": "up" },
    "memory_rss": { "status": "up" }
  },
  "error": {},
  "details": {
    "memory_heap": { "status": "up" },
    "memory_rss": { "status": "up" }
  }
}
```

---

### Liveness Probe

```
GET /health/liveness
```

Simple check that the application is running.

**Response (200):**
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

---

### Readiness Probe

```
GET /health/readiness
```

Checks if the application is ready to accept traffic.

**Response (200):**
```json
{
  "status": "ok",
  "info": {
    "memory_heap": { "status": "up" }
  },
  "error": {},
  "details": {
    "memory_heap": { "status": "up" }
  }
}
```

---

## Error Responses

All errors follow this format:

```json
{
  "statusCode": 400,
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/api/v1/courses",
  "method": "POST",
  "message": "Validation failed",
  "error": "Bad Request",
  "details": [
    {
      "field": "title",
      "message": "title must be longer than or equal to 1 characters"
    }
  ]
}
```

### Common Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request (validation error) |
| 401 | Unauthorized (missing/invalid token) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not Found |
| 409 | Conflict (duplicate resource) |
| 500 | Internal Server Error |

---

## Rate Limiting

The API implements rate limiting:
- 100 requests per minute per user
- 1000 requests per hour per user

Rate limit headers are included in responses:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1705320000
```

---

## Pagination

All list endpoints support pagination:

**Request:**
```
GET /courses?page=2&limit=10
```

**Response:**
```json
{
  "data": [...],
  "pagination": {
    "page": 2,
    "limit": 10,
    "total": 45,
    "totalPages": 5
  }
}
```

---

## Frontend Integration Checklist

1. **Authentication Flow:**
   - Implement signup/login forms
   - Store tokens securely (httpOnly cookies recommended)
   - Implement token refresh logic
   - Handle 401 errors with auto-logout

2. **Role-Based UI:**
   - Show/hide features based on user role
   - Redirect unauthorized access attempts
   - Display role-appropriate navigation

3. **Real-time Features:**
   - Implement Agora SDK for live sessions
   - Poll for new notifications or use WebSocket
   - Update UI when receiving notifications

4. **File Uploads:**
   - Get presigned URL from `/storage/upload-url`
   - Upload directly to S3 using PUT request
   - Store the `objectPath` for later reference

5. **Error Handling:**
   - Display user-friendly error messages
   - Handle validation errors field-by-field
   - Implement retry logic for transient errors

6. **State Management:**
   - Cache course data appropriately
   - Track progress locally and sync
   - Handle offline scenarios gracefully
