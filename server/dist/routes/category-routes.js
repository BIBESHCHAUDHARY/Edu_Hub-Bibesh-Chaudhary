import { Router } from "express";
import { requireInstitute } from "../middlewares/require-institute.js";
import { requireAdmin } from "../middlewares/require-admin.js";
import { createCategory, createGlobalCategory, listCategories, listGlobalCategories, updateCategory, deleteCategory, } from "../controllers/category-controller.js";
const router = Router();
router.get("/global", listGlobalCategories);
router.get("/list", listCategories);
router.post("/global", requireAdmin, createGlobalCategory);
router.post("/create", requireInstitute, createCategory);
router.put("/:id", requireInstitute, updateCategory);
router.delete("/:id", requireInstitute, deleteCategory);
export default router;
//# sourceMappingURL=category-routes.js.map