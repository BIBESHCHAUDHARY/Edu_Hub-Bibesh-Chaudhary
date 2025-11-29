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
