import { Router } from "express";
import { login } from "../controllers/auth-controller.js";
import { requireAdmin } from "../middlewares/require-admin.js";
import { studentSignup } from "../controllers/student-controller.js";
import { createInstitute } from "../controllers/institute-controller.js";
import { instructorSignup } from "../controllers/instructor-controller.js";
const router = Router();
router.post("/login", login);
router.post("/students/signup", studentSignup);
router.post("/instructors/signup", instructorSignup);
router.post("/institute/signup", requireAdmin, createInstitute);
export default router;
//# sourceMappingURL=auth-routes.js.map