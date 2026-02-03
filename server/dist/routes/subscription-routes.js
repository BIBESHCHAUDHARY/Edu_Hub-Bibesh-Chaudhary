import { Router } from "express";
import { requireAdmin } from "../middlewares/require-admin.js";
import { createPlan, listPlans, listAllPlansAdmin, assignPlanToInstitute, } from "../controllers/subscription-controller.js";
const router = Router();
router.get("/plans", listPlans);
router.get("/admin/plans", requireAdmin, listAllPlansAdmin);
router.post("/admin/plans", requireAdmin, createPlan);
router.post("/admin/assign/:instituteId", requireAdmin, assignPlanToInstitute);
export default router;
//# sourceMappingURL=subscription-routes.js.map