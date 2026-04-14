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
  InstituteSignUpPage,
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
  AdminTagsPage,
  AdminPlansPage,
  AdminPaymentsPage,
  AdminAnalyticsPage,
  AdminSupportPage,
  AdminContactSubmissionsPage,
  AdminInstituteSubscriptionsPage,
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
  InstructorCourseDiscussionsPage,
  InstructorEarningsPage,
  InstructorChatPage,
  StudentChatPage,
  StudentDashboardPage,
  StudentCoursesPage,
  StudentMyCoursesPage,
  StudentCourseDetailPage,
  StudentProfilePage,
  StudentNotificationsPage,
  StudentCertificatesPage,
  StudentPaymentReturnPage,
  StudentBundlesPage,
  InstituteReportsPage,
  InstituteSubscriptionReturnPage,
  CoursesBrowsePage,
  StudentSupportPage,
  InstructorSupportPage,
  InstituteSupportPage,
} from "./lazy-files";
import DashboardLayout from "@/components/layout/dashboard-layout";
import InstituteSubscriptionGuard from "@/components/layout/institute-subscription-guard";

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
        path: "sign-up/institute",
        element: (
          <Suspense fallback={<Loader />}>
            <InstituteSignUpPage />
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
        path: "admin/tags",
        element: (
          <Suspense fallback={<Loader />}>
            <AdminTagsPage />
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
        path: "admin/plans/subscriptions",
        element: (
          <Suspense fallback={<Loader />}>
            <AdminInstituteSubscriptionsPage />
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
        path: "admin/contact-submissions",
        element: (
          <Suspense fallback={<Loader />}>
            <AdminContactSubmissionsPage />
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
            <InstituteSubscriptionGuard>
              <InstitueInstructorListPage />
            </InstituteSubscriptionGuard>
          </Suspense>
        ),
      },
      {
        path: "institute/instructors/add",
        element: (
          <Suspense fallback={<Loader />}>
            <InstituteSubscriptionGuard>
              <InstituteInstructorAddPage />
            </InstituteSubscriptionGuard>
          </Suspense>
        ),
      },
      {
        path: "institute/courses",
        element: (
          <Suspense fallback={<Loader />}>
            <InstituteSubscriptionGuard>
              <InstituteCoursesPage />
            </InstituteSubscriptionGuard>
          </Suspense>
        ),
      },
      {
        path: "institute/courses/:courseId",
        element: (
          <Suspense fallback={<Loader />}>
            <InstituteSubscriptionGuard>
              <InstituteCourseDetailPage />
            </InstituteSubscriptionGuard>
          </Suspense>
        ),
      },
      {
        path: "institute/enrollments",
        element: (
          <Suspense fallback={<Loader />}>
            <InstituteSubscriptionGuard>
              <InstituteEnrollmentsPage />
            </InstituteSubscriptionGuard>
          </Suspense>
        ),
      },
      {
        path: "institute/revenue",
        element: (
          <Suspense fallback={<Loader />}>
            <InstituteSubscriptionGuard>
              <InstituteRevenuePage />
            </InstituteSubscriptionGuard>
          </Suspense>
        ),
      },
      {
        path: "institute/subscription/return",
        element: (
          <Suspense fallback={<Loader />}>
            <InstituteSubscriptionReturnPage />
          </Suspense>
        ),
      },
      {
        path: "institute/analytics",
        element: (
          <Suspense fallback={<Loader />}>
            <InstituteSubscriptionGuard>
              <InstituteAnalyticsPage />
            </InstituteSubscriptionGuard>
          </Suspense>
        ),
      },
      {
        path: "institute/categories",
        element: (
          <Suspense fallback={<Loader />}>
            <InstituteSubscriptionGuard>
              <InstituteCategoriesPage />
            </InstituteSubscriptionGuard>
          </Suspense>
        ),
      },
      {
        path: "institute/bundles",
        element: (
          <Suspense fallback={<Loader />}>
            <InstituteSubscriptionGuard>
              <InstituteBundlesPage />
            </InstituteSubscriptionGuard>
          </Suspense>
        ),
      },
      {
        path: "institute/reports",
        element: (
          <Suspense fallback={<Loader />}>
            <InstituteSubscriptionGuard>
              <InstituteReportsPage />
            </InstituteSubscriptionGuard>
          </Suspense>
        ),
      },
      {
        path: "institute/support",
        element: (
          <Suspense fallback={<Loader />}>
            <InstituteSupportPage />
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
        path: "instructor/chat",
        element: (
          <Suspense fallback={<Loader />}>
            <InstructorChatPage />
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
        path: "instructor/discussions/:courseId",
        element: (
          <Suspense fallback={<Loader />}>
            <InstructorCourseDiscussionsPage />
          </Suspense>
        ),
      },
      {
        path: "instructor/support",
        element: (
          <Suspense fallback={<Loader />}>
            <InstructorSupportPage />
          </Suspense>
        ),
      },
      {
        path: "instructor/earnings",
        element: (
          <Suspense fallback={<Loader />}>
            <InstructorEarningsPage />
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
        path: "student/chat",
        element: (
          <Suspense fallback={<Loader />}>
            <StudentChatPage />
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
      {
        path: "student/bundles",
        element: (
          <Suspense fallback={<Loader />}>
            <StudentBundlesPage />
          </Suspense>
        ),
      },
      {
        path: "student/support",
        element: (
          <Suspense fallback={<Loader />}>
            <StudentSupportPage />
          </Suspense>
        ),
      },
    ],
  },
]);

export default router;
