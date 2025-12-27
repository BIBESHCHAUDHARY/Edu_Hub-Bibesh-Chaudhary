import { Router } from "express";
import { requireInstitute } from "../middlewares/require-institute.js";
import { listInstructor, toggleInstructorApproval, } from "../controllers/instructor-controller.js";
const router = Router();
router.get("/list", requireInstitute, listInstructor);
router.patch("/approve/:instructorId", requireInstitute, toggleInstructorApproval);
export default router;
//# sourceMappingURL=instructor-route.js.map