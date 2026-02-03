import { Router } from "express";
import { requireInstitute } from "../middlewares/require-institute.js";
import { createBundle, listBundlesByInstitute, updateBundle, deleteBundle, } from "../controllers/bundle-controller.js";
const router = Router();
router.use(requireInstitute);
router.post("/create", createBundle);
router.get("/list", listBundlesByInstitute);
router.put("/:id", updateBundle);
router.delete("/:id", deleteBundle);
export default router;
//# sourceMappingURL=bundle-routes.js.map