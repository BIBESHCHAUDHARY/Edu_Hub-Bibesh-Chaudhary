import { Router } from "express";
import { requireAdmin } from "../middlewares/require-admin.js";
import { requireInstitute } from "../middlewares/require-institute.js";
import { requireActiveSubscription } from "../middlewares/require-active-subscription.js";
import { requireInstructor } from "../middlewares/require-instructor.js";
import { listInstructor, toggleInstructorApproval, listMyCourses, instructorAnalytics, getInstructorProfile, updateInstructorProfile, } from "../controllers/instructor-controller.js";
const router = Router();
router.get("/list", requireInstitute, requireActiveSubscription, listInstructor);
router.get("/admin/list", requireAdmin, listInstructor);
router.patch("/approve/:instructorId", requireInstitute, requireActiveSubscription, toggleInstructorApproval);
router.patch("/admin/approve/:instructorId", requireAdmin, toggleInstructorApproval);
router.get("/my-courses", requireInstructor, listMyCourses);
router.get("/analytics", requireInstructor, instructorAnalytics);
router.get("/profile", requireInstructor, getInstructorProfile);
router.patch("/profile", requireInstructor, updateInstructorProfile);
export default router;
//# sourceMappingURL=instructor-route.js.map