import { Router } from "express";
import { login } from "../controllers/auth-controller.js";
import { studentSignup } from "../controllers/student-controller.js";
import { instructorSignup } from "../controllers/instructor-controller.js";

const router = Router();

router.post("/login", login);

router.post("/students/signup", studentSignup);

router.post("/instructors/signup", instructorSignup);

export default router;
