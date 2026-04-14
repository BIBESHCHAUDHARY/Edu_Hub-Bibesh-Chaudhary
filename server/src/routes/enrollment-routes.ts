import { Router } from "express";
import { requireStudent } from "../middlewares/require-student.js";
import { requireInstitute } from "../middlewares/require-institute.js";
import { requireInstituteOrInstructor } from "../middlewares/require-institute-or-instructor.js";
import { requireActiveSubscription } from "../middlewares/require-active-subscription.js";
import {
  enroll,
  myEnrollments,
  checkEnrollment,
  getCourseProgress,
  markContentComplete,
  listEnrollmentsByInstitute,
  listEnrollmentsByCourse,
  updateProgress,
  downloadCertificate,
  generateCertificateForEnrollment,
} from "../controllers/enrollment-controller.js";

const router = Router();

router.post("/enroll", requireStudent, enroll);
router.get("/my", requireStudent, myEnrollments);
router.get(
  "/my/certificate/:enrollmentId",
  requireStudent,
  downloadCertificate
);
router.post(
  "/my/certificate/:enrollmentId/generate",
  requireStudent,
  generateCertificateForEnrollment
);
router.get("/check/:courseId", requireStudent, checkEnrollment);
router.get("/course/:courseId/progress", requireStudent, getCourseProgress);
router.get(
  "/course/:courseId/enrollments",
  requireInstituteOrInstructor,
  requireActiveSubscription,
  listEnrollmentsByCourse
);
router.post(
  "/:enrollmentId/content/:contentId/complete",
  requireStudent,
  markContentComplete
);
router.get("/institute", requireInstitute, requireActiveSubscription, listEnrollmentsByInstitute);
router.patch("/:enrollment_id/progress", requireStudent, updateProgress);

export default router;
