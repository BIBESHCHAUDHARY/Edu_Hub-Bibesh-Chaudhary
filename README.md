# EduHub — Multi-tenant LMS SaaS

EduHub is a multi-tenant Learning Management System (LaaS) with four roles: **Super Admin**, **Institute (Tenant)**, **Instructor**, and **Student**.

## Tech Stack

- **Client:** React 19, TypeScript, Vite, React Router, Redux Toolkit (persist), Zod, React Hook Form, Tailwind, shadcn/ui
- **Server:** Node.js, Express, TypeScript, PostgreSQL (pg), bcrypt, JWT, multer (uploads)
- **Database:** PostgreSQL with tables for users, institutes, instructors, students, courses, categories, tags, enrollments, payments, reviews, notifications, support tickets, bundles, subscription plans, course content, discussions

## Setup

### Prerequisites

- Node.js 18+
- PostgreSQL

### Server

```bash
cd server
cp .env.example .env
# Edit .env: DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, JWT_SECRET, PORT (e.g. 3000), SUPERADMIN_EMAIL, SUPERADMIN_PASSWORD
npm install
npm run build
npm start
# Or: npm run dev
```

- Creates tables on first run (`db-init`) and seeds a Super Admin user from `SUPERADMIN_EMAIL` / `SUPERADMIN_PASSWORD`.

### Client

```bash
cd client
cp .env.example .env
# Optional: VITE_API_URL=http://localhost:3000/api
npm install
npm run dev
```

- Default dev URL: http://localhost:5173

## Roles & Features

### Super Admin

- **Dashboard:** `/dashboard/admin`
- **Institutes:** List, add institutes
- **Instructors:** List all instructors
- **Categories:** Create global categories (`/dashboard/admin/categories`)
- **Plans:** View subscription plans (`/dashboard/admin/plans`)
- **Payments:** View all payments (`/dashboard/admin/payments`)
- **Analytics:** Platform-wide revenue, students, instructors, institutes, courses, enrollments
- **Support:** View and reply to support tickets

### Institute (Tenant)

- **Dashboard:** `/dashboard/institute`
- **Instructors:** List (filtered by institute), approve/reject, add instructor
- **Courses:** List/create/update/delete courses, assign instructor, categories
- **Categories:** List/create categories (institute-scoped)
- **Bundles:** Create/manage course bundles
- **Enrollments:** View enrollments for institute courses
- **Revenue:** View revenue and payment list
- **Analytics:** Revenue, enrollments, courses, instructors

### Instructor

- **Dashboard:** `/dashboard/instructor`
- **My Courses:** Courses assigned to the instructor
- **Analytics:** Enrollments, average rating, reviews, course count
- **Application:** Sign up with institute selection; institute approves

### Student / User

- **Dashboard:** `/dashboard/student`
- **Browse Courses:** Search/filter courses (`/dashboard/student/courses` or public `/courses`)
- **Course Detail:** View course, content list, reviews, enroll
- **My Courses:** Enrolled courses, progress, certificate link
- **Profile:** Update name, phone
- **Notifications:** List notifications
- **Reviews:** Rate and comment on enrolled courses (API: `POST /api/review/create`)

## API Overview

Base: `http://localhost:3000/api` (or `VITE_API_URL`)

| Area | Endpoints |
|------|-----------|
| Auth | `POST /auth/login`, `/auth/students/signup`, `/auth/instructors/signup`, `POST /auth/institute/signup` (admin) |
| Course | `GET /course/discover`, `GET /course/:courseId`, `GET /course/:courseId/content`, `POST /course/create`, `GET /course/list/mine`, `PUT /course/update/:courseId`, `DELETE /course/delete/:courseId`, content CRUD |
| Category | `GET /category/global`, `GET /category/list`, `POST /category/global` (admin), `POST /category/create` (institute) |
| Enrollment | `POST /enrollment/enroll`, `GET /enrollment/my`, `GET /enrollment/institute`, `PATCH /enrollment/:id/progress` |
| Payment | `POST /payment/create`, `POST /payment/khalti/confirm`, `GET /payment/my`, `GET /payment/admin/all`, `GET /payment/institute/revenue` |
| Review | `POST /review/create`, `GET /review/course/:courseId`, `GET /review/course/:courseId/me` |
| Notification | `GET /notification/my`, `PATCH /notification/:id/read` |
| Support | `POST /support/create`, `GET /support/my`, `GET /support/admin/all`, `PATCH /support/:id/reply` |
| Bundle | `POST /bundle/create`, `GET /bundle/list`, `PUT /bundle/:id`, `DELETE /bundle/:id` |
| Subscription | `GET /subscription/plans`, `GET /subscription/admin/plans`, `POST /subscription/admin/plans`, `POST /subscription/admin/assign/:instituteId` |
| Tag | `GET /tag/list`, `POST /tag/create` (admin), `DELETE /tag/:id`, course-tag associations |
| Discussion | `GET /discussion/course/:courseId`, `POST /discussion/course/:courseId`, `POST /discussion/course/:courseId/reply` |
| Analytics | `GET /analytics/admin`, `GET /analytics/institute` |
| Instructor | `GET /instructor/list`, `PATCH /instructor/approve/:instructorId`, `GET /instructor/my-courses`, `GET /instructor/analytics` |
| Student | `GET /student/profile`, `PATCH /student/profile`, `PATCH /student/password` |

Protected routes use `Authorization: Bearer <token>`. Admin role is normalized to `admin` in login response; DB seeder uses `ADMIN` and middleware accepts both.

## Payment (Khalti)

- Student enrolls: `POST /enrollment/enroll` (no payment) or use Khalti flow.
- Khalti confirm: `POST /payment/khalti/confirm` with `payment_id`, `course_id`, `amount`, `transaction_id`; creates payment and enrollment. Frontend Khalti SDK integration can call this after successful Khalti payment.

## File Uploads

- Server accepts multipart uploads (e.g. course content: videos, PDFs, images) via multer; files stored under `server/uploads/`.
- Static files served at `http://localhost:3000/uploads/*`.

## Project Structure

```
EduHub/
├── client/                 # React Vite app
│   ├── src/
│   │   ├── components/     # UI, layout, common
│   │   ├── lib/            # api.ts, utils
│   │   ├── pages/          # auth, website, dashboard (admin, institute, instructor, student)
│   │   ├── redux/          # store, auth slice, provider
│   │   ├── routes/         # router, lazy-files
│   │   ├── schema/         # Zod schemas
│   │   └── constants/      # bar-data (sidebar)
│   └── .env.example
├── server/
│   ├── src/
│   │   ├── config/         # db, db-init
│   │   ├── controllers/   # auth, course, institute, instructor, student, category, enrollment, payment, review, notification, support, bundle, subscription, tag, discussion, analytics
│   │   ├── middlewares/   # require-admin, require-institute, require-instructor, require-student, require-auth, upload
│   │   ├── routes/        # index + per-domain routes
│   │   ├── seed/          # super-admin-seeder
│   │   ├── types/         # express, course, category, etc.
│   │   └── app.ts, server.ts
│   └── .env.example
└── README.md
```

## Notes

- **Instructor signup (public):** Requires `instituteId`; only the institute “Add Instructor” form sends it. Public instructor signup page can be extended to fetch institutes and show a dropdown.
- **Khalti:** Backend supports `POST /payment/khalti/confirm`; frontend Khalti SDK and checkout flow can be added on course detail / checkout page.
- **Certificates:** Enrollment has `certificate_url`; institute/admin can set it when marking completion (e.g. via enrollment progress update).
- **Discussion/Q&A:** Endpoints exist; instructor discussion page can list courses and link to course discussions.
