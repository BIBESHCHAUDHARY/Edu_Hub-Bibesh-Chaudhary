import { Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";

import Loader from "../components/common/loader/loader";

import { AboutUsPage, HomePage } from "./lazy-files";
import WebsiteLayout from "@/components/layout/website-layout";

const router = createBrowserRouter([
  {
    path: "/",
    element: <WebsiteLayout />,
    children: [
      {
        path: "",
        element: (
          <Suspense fallback={<Loader />}>
            <HomePage />
          </Suspense>
        ),
      },
      {
        path: "/about-us",
        element: (
          <Suspense fallback={<Loader />}>
            <AboutUsPage />
          </Suspense>
        ),
      },
    ],
  },
]);

export default router;
