import { Router } from "express";
import { requireInstitute } from "../middlewares/require-institute.js";
import { createCourse, listCourses, updateCourse, deleteCourse } from "../controllers/course-controller.js";
const router = Router();
// All course routes require institute authentication
router.use(requireInstitute);
router.post("/create", createCourse);
router.get("/list", listCourses);
router.put("/update/:courseId", updateCourse);
router.delete("/delete/:courseId", deleteCourse);
export default router;
//# sourceMappingURL=course-routes.js.map