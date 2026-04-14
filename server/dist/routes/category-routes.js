import { Router } from "express";
import { requireInstitute } from "../middlewares/require-institute.js";
import { requireActiveSubscription } from "../middlewares/require-active-subscription.js";
import { requireAdmin } from "../middlewares/require-admin.js";
import { createCategory, createGlobalCategory, listCategories, listGlobalCategories, updateCategory, deleteCategory, } from "../controllers/category-controller.js";
const router = Router();
router.get("/global", listGlobalCategories);
router.get("/list", listCategories);
router.post("/global", requireAdmin, createGlobalCategory);
router.post("/create", requireInstitute, requireActiveSubscription, createCategory);
router.put("/:id", requireInstitute, requireActiveSubscription, updateCategory);
router.delete("/:id", requireInstitute, requireActiveSubscription, deleteCategory);
export default router;
//# sourceMappingURL=category-routes.js.map