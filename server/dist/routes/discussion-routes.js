import { Router } from "express";
import { requireAuth } from "../middlewares/require-auth.js";
import { createPost, listPostsByCourse, replyToPost, } from "../controllers/discussion-controller.js";
const router = Router();
router.get("/course/:courseId", requireAuth, listPostsByCourse);
router.post("/course/:courseId", requireAuth, createPost);
router.post("/course/:courseId/reply", requireAuth, replyToPost);
export default router;
//# sourceMappingURL=discussion-routes.js.map