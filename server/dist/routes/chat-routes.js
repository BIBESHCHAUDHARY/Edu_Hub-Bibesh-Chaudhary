import { Router } from "express";
import { requireStudent } from "../middlewares/require-student.js";
import { requireInstructor } from "../middlewares/require-instructor.js";
import { requireAuth } from "../middlewares/require-auth.js";
import { listStudentConversations, listInstructorConversations, getMessages, } from "../controllers/chat-controller.js";
const router = Router();
router.get("/student/conversations", requireStudent, listStudentConversations);
router.get("/instructor/conversations", requireInstructor, listInstructorConversations);
router.get("/messages/:instructorId/:studentId", requireAuth, getMessages);
export default router;
//# sourceMappingURL=chat-routes.js.map