import { Router } from "express";
import { requireAdmin } from "../middlewares/require-admin.js";
import { requireInstitute } from "../middlewares/require-institute.js";
import { createPlan, listPlans, listAllPlansAdmin, assignPlanToInstitute, getMySubscriptionStatus, initiateKhaltiSubscription, confirmKhaltiSubscription, initiateEsewaSubscription, confirmEsewaSubscription, listInstituteSubscriptionsAdmin, } from "../controllers/subscription-controller.js";
const router = Router();
router.get("/plans", listPlans);
router.get("/status", requireInstitute, getMySubscriptionStatus);
router.post("/khalti/initiate", requireInstitute, initiateKhaltiSubscription);
router.post("/khalti/confirm", requireInstitute, confirmKhaltiSubscription);
router.post("/esewa/initiate", requireInstitute, initiateEsewaSubscription);
router.post("/esewa/confirm", requireInstitute, confirmEsewaSubscription);
router.get("/admin/plans", requireAdmin, listAllPlansAdmin);
router.post("/admin/plans", requireAdmin, createPlan);
router.post("/admin/assign/:instituteId", requireAdmin, assignPlanToInstitute);
router.get("/admin/institutes", requireAdmin, listInstituteSubscriptionsAdmin);
export default router;
//# sourceMappingURL=subscription-routes.js.map