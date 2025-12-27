import { lazy } from "react";

// Authentication Pages
export const LoginPage = lazy(() => import("@/pages/auth/login"));

export const InstructorSignUpPage = lazy(
  () => import("@/pages/auth/sign-up/instructor")
);

export const StudentSignUpPage = lazy(
  () => import("@/pages/auth/sign-up/student")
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

// Institute Dashbaord Pages
export const InstituteInstructorAddPage = lazy(
  () => import("@/pages/dashboard/institute/instructor/add-institute/page")
);

export const InstitueInstructorListPage = lazy(
  () => import("@/pages/dashboard/institute/instructor/page")
);
