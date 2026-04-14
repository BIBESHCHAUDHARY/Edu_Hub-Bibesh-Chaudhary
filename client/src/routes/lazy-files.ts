import { lazy } from "react";

// Authentication Pages
export const LoginPage = lazy(() => import("@/pages/auth/login"));

export const InstructorSignUpPage = lazy(
  () => import("@/pages/auth/sign-up/instructor")
);

export const StudentSignUpPage = lazy(
  () => import("@/pages/auth/sign-up/student")
);

export const InstituteSignUpPage = lazy(
  () => import("@/pages/auth/sign-up/institute")
);

export const ForgotPasswordPage = lazy(
  () => import("@/pages/auth/forgot-password")
);

// Website Pages
export const HomePage = lazy(() => import("@/pages/website/home"));

export const AboutUsPage = lazy(() => import("@/pages/website/about-us"));

export const ContactUsPage = lazy(() => import("@/pages/website/contact-us"));

// Admin Dashbaord Pages
export const AdminInstituteAddPage = lazy(
  () => import("@/pages/dashboard/admin/institute/add-institute/page")
);

export const AdminInstitueListPage = lazy(
  () => import("@/pages/dashboard/admin/institute/page")
);

export const AdminInstructorListPage = lazy(
  () => import("@/pages/dashboard/admin/instructor/page")
);

export const AdminInstructorAddPage = lazy(
  () => import("@/pages/dashboard/admin/instructor/add/page")
);

// Admin Dashboard Pages
export const AdminDashboardPage = lazy(
  () => import("@/pages/dashboard/admin/dashboard/page")
);

// Institute Dashboard Pages
export const InstituteDashboardPage = lazy(
  () => import("@/pages/dashboard/institute/dashboard/page")
);

export const InstituteInstructorAddPage = lazy(
  () => import("@/pages/dashboard/institute/instructor/add-institute/page")
);

export const InstitueInstructorListPage = lazy(
  () => import("@/pages/dashboard/institute/instructor/page")
);

// Instructor Dashboard Pages
export const InstructorDashboardPage = lazy(
  () => import("@/pages/dashboard/instructor/dashboard/page")
);

// Student Dashboard Pages
export const StudentDashboardPage = lazy(
  () => import("@/pages/dashboard/student/dashboard/page")
);
export const StudentCoursesPage = lazy(
  () => import("@/pages/dashboard/student/courses/page")
);
export const StudentMyCoursesPage = lazy(
  () => import("@/pages/dashboard/student/my-courses/page")
);
export const StudentCourseDetailPage = lazy(
  () => import("@/pages/dashboard/student/course-detail/page")
);
export const StudentProfilePage = lazy(
  () => import("@/pages/dashboard/student/profile/page")
);
export const StudentNotificationsPage = lazy(
  () => import("@/pages/dashboard/student/notifications/page")
);
export const StudentCertificatesPage = lazy(
  () => import("@/pages/dashboard/student/certificates/page")
);
export const StudentPaymentReturnPage = lazy(
  () => import("@/pages/dashboard/student/payment-return/page")
);
export const StudentBundlesPage = lazy(
  () => import("@/pages/dashboard/student/bundles/page")
);

// Instructor Dashboard Pages (extra)
export const InstructorCoursesPage = lazy(
  () => import("@/pages/dashboard/instructor/courses/page")
);
export const InstructorAnalyticsPage = lazy(
  () => import("@/pages/dashboard/instructor/analytics/page")
);
export const InstructorProfilePage = lazy(
  () => import("@/pages/dashboard/instructor/profile/page")
);
export const InstructorDiscussionsPage = lazy(
  () => import("@/pages/dashboard/instructor/discussions/page")
);
export const InstructorCourseDiscussionsPage = lazy(
  () => import("@/pages/dashboard/instructor/discussions/course/page")
);
export const InstructorEarningsPage = lazy(
  () => import("@/pages/dashboard/instructor/earnings/page")
);
export const InstructorChatPage = lazy(
  () => import("@/pages/dashboard/instructor/chat/page")
);
export const StudentChatPage = lazy(
  () => import("@/pages/dashboard/student/chat/page")
);

// Institute Dashboard Pages (extra)
export const InstituteCoursesPage = lazy(
  () => import("@/pages/dashboard/institute/courses/page")
);
export const InstituteCourseDetailPage = lazy(
  () => import("@/pages/dashboard/institute/courses/course-detail/page")
);
export const InstituteEnrollmentsPage = lazy(
  () => import("@/pages/dashboard/institute/enrollments/page")
);
export const InstituteRevenuePage = lazy(
  () => import("@/pages/dashboard/institute/revenue/page")
);
export const InstituteAnalyticsPage = lazy(
  () => import("@/pages/dashboard/institute/analytics/page")
);
export const InstituteCategoriesPage = lazy(
  () => import("@/pages/dashboard/institute/categories/page")
);
export const InstituteBundlesPage = lazy(
  () => import("@/pages/dashboard/institute/bundles/page")
);
export const InstituteReportsPage = lazy(
  () => import("@/pages/dashboard/institute/reports/page")
);
export const InstituteSubscriptionReturnPage = lazy(
  () => import("@/pages/dashboard/institute/subscription-return/page")
);

// Admin Dashboard Pages (extra)
export const AdminCategoriesPage = lazy(
  () => import("@/pages/dashboard/admin/categories/page")
);
export const AdminTagsPage = lazy(
  () => import("@/pages/dashboard/admin/tags/page")
);
export const AdminPlansPage = lazy(
  () => import("@/pages/dashboard/admin/plans/page")
);
export const AdminInstituteSubscriptionsPage = lazy(
  () => import("@/pages/dashboard/admin/plans/subscriptions/page")
);
export const AdminPaymentsPage = lazy(
  () => import("@/pages/dashboard/admin/payments/page")
);
export const AdminAnalyticsPage = lazy(
  () => import("@/pages/dashboard/admin/analytics/page")
);
export const AdminSupportPage = lazy(
  () => import("@/pages/dashboard/admin/support/page")
);

export const AdminContactSubmissionsPage = lazy(
  () => import("@/pages/dashboard/admin/contact-submissions/page")
);

export const StudentSupportPage = lazy(
  () => import("@/pages/dashboard/student/support/page")
);
export const InstructorSupportPage = lazy(
  () => import("@/pages/dashboard/instructor/support/page")
);
export const InstituteSupportPage = lazy(
  () => import("@/pages/dashboard/institute/support/page")
);

// Website - public course browse
export const CoursesBrowsePage = lazy(
  () => import("@/pages/website/courses/page")
);
