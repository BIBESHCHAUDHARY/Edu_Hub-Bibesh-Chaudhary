import { Router } from "express";
import { requireStudent } from "../middlewares/require-student.js";
import { createReview, listReviewsByCourse, myReviewForCourse, } from "../controllers/review-controller.js";
const router = Router();
router.post("/create", requireStudent, createReview);
router.get("/course/:courseId", listReviewsByCourse);
router.get("/course/:courseId/me", requireStudent, myReviewForCourse);
export default router;
//# sourceMappingURL=review-routes.js.map