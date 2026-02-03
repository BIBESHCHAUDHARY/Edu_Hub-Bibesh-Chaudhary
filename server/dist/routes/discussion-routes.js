import { Router } from "express";
import { createPost, listPostsByCourse, replyToPost, } from "../controllers/discussion-controller.js";
const router = Router();
router.get("/course/:courseId", listPostsByCourse);
router.post("/course/:courseId", createPost);
router.post("/course/:courseId/reply", replyToPost);
export default router;
//# sourceMappingURL=discussion-routes.js.map