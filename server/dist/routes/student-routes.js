import { Router } from "express";
import { requireStudent } from "../middlewares/require-student.js";
import { getProfile, updateProfile, changePassword, } from "../controllers/student-controller.js";
const router = Router();
router.use(requireStudent);
router.get("/profile", getProfile);
router.patch("/profile", updateProfile);
router.patch("/password", changePassword);
export default router;
//# sourceMappingURL=student-routes.js.map