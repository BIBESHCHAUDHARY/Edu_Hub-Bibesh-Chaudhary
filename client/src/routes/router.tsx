import { Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";

import Loader from "../components/common/loader/loader";

import WebsiteLayout from "@/components/layout/website-layout";
import AuthenticationLayout from "@/components/layout/authentication-layout";

import {
  HomePage,
  LoginPage,
  AboutUsPage,
  ContactUsPage,
  StudentSignUpPage,
  ForgotPasswordPage,
  InstructorSignUpPage,
  AdminInstitueListPage,
  AdminInstituteAddPage,
  InstitueInstructorListPage,
  InstituteInstructorAddPage,
  AdminInstructorListPage,
  AdminInstructorAddPage,
  AdminDashboardPage,
  AdminCategoriesPage,
  AdminPlansPage,
  AdminPaymentsPage,
  AdminAnalyticsPage,
  AdminSupportPage,
  InstituteDashboardPage,
  InstituteCoursesPage,
  InstituteCourseDetailPage,
  InstituteEnrollmentsPage,
  InstituteRevenuePage,
  InstituteAnalyticsPage,
  InstituteCategoriesPage,
  InstituteBundlesPage,
  InstructorDashboardPage,
  InstructorCoursesPage,
  InstructorAnalyticsPage,
  InstructorProfilePage,
  InstructorDiscussionsPage,
  StudentDashboardPage,
  StudentCoursesPage,
  StudentMyCoursesPage,
  StudentCourseDetailPage,
  StudentProfilePage,
  StudentNotificationsPage,
  StudentCertificatesPage,
  StudentPaymentReturnPage,
  InstituteReportsPage,
  CoursesBrowsePage,
} from "./lazy-files";
import DashboardLayout from "@/components/layout/dashboard-layout";

const router = createBrowserRouter([
  {
    path: "/",
    element: <WebsiteLayout />,
    children: [
      {
        index: true,
        element: (
          <Suspense fallback={<Loader />}>
            <HomePage />
          </Suspense>
        ),
      },
      {
        path: "about-us",
        element: (
          <Suspense fallback={<Loader />}>
            <AboutUsPage />
          </Suspense>
        ),
      },
      {
        path: "contact-us",
        element: (
          <Suspense fallback={<Loader />}>
            <ContactUsPage />
          </Suspense>
        ),
      },
      {
        path: "courses",
        element: (
          <Suspense fallback={<Loader />}>
            <CoursesBrowsePage />
          </Suspense>
        ),
      },
    ],
  },
  {
    path: "/",
    element: <AuthenticationLayout />,
    children: [
      {
        path: "login",
        element: (
          <Suspense fallback={<Loader />}>
            <LoginPage />
          </Suspense>
        ),
      },
      {
        path: "sign-up/instructor",
        element: (
          <Suspense fallback={<Loader />}>
            <InstructorSignUpPage />
          </Suspense>
        ),
      },
      {
        path: "sign-up/student",
        element: (
          <Suspense fallback={<Loader />}>
            <StudentSignUpPage />
          </Suspense>
        ),
      },
      {
        path: "forgot-password",
        element: (
          <Suspense fallback={<Loader />}>
            <ForgotPasswordPage />
          </Suspense>
        ),
      },
    ],
  },
  {
    path: "/dashboard/*",
    element: <DashboardLayout />,
    children: [
      {
        path: "admin",
        element: (
          <Suspense fallback={<Loader />}>
            <AdminDashboardPage />
          </Suspense>
        ),
      },
      {
        path: "admin/institutes",
        element: (
          <Suspense fallback={<Loader />}>
            <AdminInstitueListPage />
          </Suspense>
        ),
      },
      {
        path: "admin/institutes/add",
        element: (
          <Suspense fallback={<Loader />}>
            <AdminInstituteAddPage />
          </Suspense>
        ),
      },
      {
        path: "admin/instructors",
        element: (
          <Suspense fallback={<Loader />}>
            <AdminInstructorListPage />
          </Suspense>
        ),
      },
      {
        path: "admin/instructors/add",
        element: (
          <Suspense fallback={<Loader />}>
            <AdminInstructorAddPage />
          </Suspense>
        ),
      },
      {
        path: "admin/categories",
        element: (
          <Suspense fallback={<Loader />}>
            <AdminCategoriesPage />
          </Suspense>
        ),
      },
      {
        path: "admin/plans",
        element: (
          <Suspense fallback={<Loader />}>
            <AdminPlansPage />
          </Suspense>
        ),
      },
      {
        path: "admin/payments",
        element: (
          <Suspense fallback={<Loader />}>
            <AdminPaymentsPage />
          </Suspense>
        ),
      },
      {
        path: "admin/analytics",
        element: (
          <Suspense fallback={<Loader />}>
            <AdminAnalyticsPage />
          </Suspense>
        ),
      },
      {
        path: "admin/support",
        element: (
          <Suspense fallback={<Loader />}>
            <AdminSupportPage />
          </Suspense>
        ),
      },
      {
        path: "institute",
        element: (
          <Suspense fallback={<Loader />}>
            <InstituteDashboardPage />
          </Suspense>
        ),
      },
      {
        path: "institute/instructors",
        element: (
          <Suspense fallback={<Loader />}>
            <InstitueInstructorListPage />
          </Suspense>
        ),
      },
      {
        path: "institute/instructors/add",
        element: (
          <Suspense fallback={<Loader />}>
            <InstituteInstructorAddPage />
          </Suspense>
        ),
      },
      {
        path: "institute/courses",
        element: (
          <Suspense fallback={<Loader />}>
            <InstituteCoursesPage />
          </Suspense>
        ),
      },
      {
        path: "institute/courses/:courseId",
        element: (
          <Suspense fallback={<Loader />}>
            <InstituteCourseDetailPage />
          </Suspense>
        ),
      },
      {
        path: "institute/enrollments",
        element: (
          <Suspense fallback={<Loader />}>
            <InstituteEnrollmentsPage />
          </Suspense>
        ),
      },
      {
        path: "institute/revenue",
        element: (
          <Suspense fallback={<Loader />}>
            <InstituteRevenuePage />
          </Suspense>
        ),
      },
      {
        path: "institute/analytics",
        element: (
          <Suspense fallback={<Loader />}>
            <InstituteAnalyticsPage />
          </Suspense>
        ),
      },
      {
        path: "institute/categories",
        element: (
          <Suspense fallback={<Loader />}>
            <InstituteCategoriesPage />
          </Suspense>
        ),
      },
      {
        path: "institute/bundles",
        element: (
          <Suspense fallback={<Loader />}>
            <InstituteBundlesPage />
          </Suspense>
        ),
      },
      {
        path: "institute/reports",
        element: (
          <Suspense fallback={<Loader />}>
            <InstituteReportsPage />
          </Suspense>
        ),
      },
      {
        path: "instructor",
        element: (
          <Suspense fallback={<Loader />}>
            <InstructorDashboardPage />
          </Suspense>
        ),
      },
      {
        path: "instructor/courses",
        element: (
          <Suspense fallback={<Loader />}>
            <InstructorCoursesPage />
          </Suspense>
        ),
      },
      {
        path: "instructor/courses/:courseId",
        element: (
          <Suspense fallback={<Loader />}>
            <InstituteCourseDetailPage />
          </Suspense>
        ),
      },
      {
        path: "instructor/analytics",
        element: (
          <Suspense fallback={<Loader />}>
            <InstructorAnalyticsPage />
          </Suspense>
        ),
      },
      {
        path: "instructor/profile",
        element: (
          <Suspense fallback={<Loader />}>
            <InstructorProfilePage />
          </Suspense>
        ),
      },
      {
        path: "instructor/discussions",
        element: (
          <Suspense fallback={<Loader />}>
            <InstructorDiscussionsPage />
          </Suspense>
        ),
      },
      {
        path: "student",
        element: (
          <Suspense fallback={<Loader />}>
            <StudentDashboardPage />
          </Suspense>
        ),
      },
      {
        path: "student/courses",
        element: (
          <Suspense fallback={<Loader />}>
            <StudentCoursesPage />
          </Suspense>
        ),
      },
      {
        path: "student/my-courses",
        element: (
          <Suspense fallback={<Loader />}>
            <StudentMyCoursesPage />
          </Suspense>
        ),
      },
      {
        path: "student/courses/:courseId",
        element: (
          <Suspense fallback={<Loader />}>
            <StudentCourseDetailPage />
          </Suspense>
        ),
      },
      {
        path: "student/payment/return",
        element: (
          <Suspense fallback={<Loader />}>
            <StudentPaymentReturnPage />
          </Suspense>
        ),
      },
      {
        path: "student/profile",
        element: (
          <Suspense fallback={<Loader />}>
            <StudentProfilePage />
          </Suspense>
        ),
      },
      {
        path: "student/notifications",
        element: (
          <Suspense fallback={<Loader />}>
            <StudentNotificationsPage />
          </Suspense>
        ),
      },
      {
        path: "student/certificates",
        element: (
          <Suspense fallback={<Loader />}>
            <StudentCertificatesPage />
          </Suspense>
        ),
      },
    ],
  },
]);

export default router;
