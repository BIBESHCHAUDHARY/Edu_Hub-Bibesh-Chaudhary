import { Router } from "express";
import { login, changePassword } from "../controllers/auth-controller.js";
import { requireAuth } from "../middlewares/require-auth.js";
import { requireAdmin } from "../middlewares/require-admin.js";
import { studentSignup } from "../controllers/student-controller.js";
import { createInstitute, createInstitutePublic } from "../controllers/institute-controller.js";
import { instructorSignup } from "../controllers/instructor-controller.js";
const router = Router();
router.post("/login", login);
router.post("/change-password", requireAuth, changePassword);
router.post("/students/signup", studentSignup);
router.post("/instructors/signup", instructorSignup);
router.post("/institute/signup", requireAdmin, createInstitute);
router.post("/institute/register", createInstitutePublic);
export default router;
//# sourceMappingURL=auth-routes.js.map