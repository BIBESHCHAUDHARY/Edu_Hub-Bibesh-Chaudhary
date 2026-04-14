import { Router } from "express";
import { requireInstitute } from "../middlewares/require-institute.js";
import { requireActiveSubscription } from "../middlewares/require-active-subscription.js";
import { listActiveBundlesPublic, createBundle, listBundlesByInstitute, updateBundle, deleteBundle, } from "../controllers/bundle-controller.js";
const router = Router();
// Public list of active bundles for students
router.get("/public", listActiveBundlesPublic);
// Institute-only routes
router.use(requireInstitute);
router.use(requireActiveSubscription);
router.post("/create", createBundle);
router.get("/list", listBundlesByInstitute);
router.put("/:id", updateBundle);
router.delete("/:id", deleteBundle);
export default router;
//# sourceMappingURL=bundle-routes.js.map