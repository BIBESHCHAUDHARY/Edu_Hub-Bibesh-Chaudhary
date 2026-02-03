import { Router } from "express";
import { requireInstitute } from "../middlewares/require-institute.js";
import { requireInstituteOrInstructor } from "../middlewares/require-institute-or-instructor.js";
import { requireAuth } from "../middlewares/require-auth.js";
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

// Institute and Instructor routes (require authentication)
router.post("/create", requireInstituteOrInstructor, createCourse);
router.get("/list", requireInstituteOrInstructor, listCourses);
router.put("/update/:courseId", requireInstituteOrInstructor, updateCourse);
router.delete("/delete/:courseId", requireInstituteOrInstructor, deleteCourse);

// Public course detail & content (generic :courseId routes last)
router.get("/:courseId", getCourseById);
router.get("/:courseId/content", listCourseContent);

// Institute (auth required)
router.post("/create", requireInstitute, createCourse);
router.put("/update/:courseId", requireInstitute, updateCourse);
router.delete("/delete/:courseId", requireInstitute, deleteCourse);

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

router.post("/:courseId/categories", requireInstitute, addCategoryToCourse);
router.delete(
  "/:courseId/categories/:categoryId",
  requireInstitute,
  removeCategoryFromCourse
);

export default router;
