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
    ],
  },
]);

export default router;
