import { Router } from "express";
import { requireInstitute } from "../middlewares/require-institute.js";
import { requireInstituteOrInstructor } from "../middlewares/require-institute-or-instructor.js";
import { requireActiveSubscription } from "../middlewares/require-active-subscription.js";
import { requireAuth, optionalAuth } from "../middlewares/require-auth.js";
import { upload } from "../middlewares/upload.js";
import {
  discoverCourses,
  getCourseById,
  createCourse,
  listCourses,
  updateCourse,
  deleteCourse,
  addCourseContent,
  addCourseContentUpload,
  listCourseContent,
  updateCourseContent,
  deleteCourseContent,
  addCategoryToCourse,
  removeCategoryFromCourse,
} from "../controllers/course-controller.js";

const router = Router();

// Public routes (specific paths first to avoid :courseId matching)
router.get("/discover", discoverCourses);

// Institute and Instructor routes (require authentication + subscription for institute)
router.post("/create", requireInstituteOrInstructor, requireActiveSubscription, createCourse);
router.get("/list", requireInstituteOrInstructor, requireActiveSubscription, listCourses);
router.put("/update/:courseId", requireInstituteOrInstructor, requireActiveSubscription, updateCourse);
router.delete("/delete/:courseId", requireInstituteOrInstructor, requireActiveSubscription, deleteCourse);

// Public course detail & content (generic :courseId routes last)
router.get("/:courseId", optionalAuth, getCourseById);
router.get("/:courseId/content", listCourseContent);

// Institute (auth + active subscription required)
router.post("/create", requireInstitute, requireActiveSubscription, createCourse);
router.put("/update/:courseId", requireInstitute, requireActiveSubscription, updateCourse);
router.delete("/delete/:courseId", requireInstitute, requireActiveSubscription, deleteCourse);

router.post("/:courseId/content", requireAuth, addCourseContent);
router.post(
  "/:courseId/content/upload",
  requireAuth,
  upload.single("file"),
  addCourseContentUpload
);
router.put("/:courseId/content/:contentId", requireAuth, updateCourseContent);
router.delete(
  "/:courseId/content/:contentId",
  requireAuth,
  deleteCourseContent
);

router.post("/:courseId/categories", requireInstitute, requireActiveSubscription, addCategoryToCourse);
router.delete(
  "/:courseId/categories/:categoryId",
  requireInstitute,
  requireActiveSubscription,
  removeCategoryFromCourse
);

export default router;
