import { Router } from "express";
import { requireAdmin } from "../middlewares/require-admin.js";
import { requireInstituteOrInstructor } from "../middlewares/require-institute-or-instructor.js";
import { requireAuth } from "../middlewares/require-auth.js";
import { adminAnalytics, instituteAnalytics, instructorAnalytics, studentAnalytics } from "../controllers/analytics-controller.js";
const router = Router();
router.get("/admin", requireAdmin, adminAnalytics);
router.get("/institute", requireInstituteOrInstructor, instituteAnalytics);
router.get("/instructor", requireAuth, instructorAnalytics);
router.get("/student", requireAuth, studentAnalytics);
export default router;
//# sourceMappingURL=analytics-routes.js.map