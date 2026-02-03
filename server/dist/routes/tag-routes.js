import { Router } from "express";
import { requireAdmin } from "../middlewares/require-admin.js";
import { createTag, listTags, deleteTag, addTagToCourse, removeTagFromCourse, } from "../controllers/tag-controller.js";
const router = Router();
router.get("/list", listTags);
router.post("/create", requireAdmin, createTag);
router.delete("/:id", requireAdmin, deleteTag);
router.post("/course/:courseId/:tagId", addTagToCourse);
router.delete("/course/:courseId/:tagId", removeTagFromCourse);
export default router;
//# sourceMappingURL=tag-routes.js.map