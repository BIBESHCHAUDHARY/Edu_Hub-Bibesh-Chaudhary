import { Router } from "express";
import { requireAdmin } from "../middlewares/require-admin.js";
import { listInstitutes } from "../controllers/institute-controller.js";
const router = Router();
router.get("/list", requireAdmin, listInstitutes);
export default router;
//# sourceMappingURL=institute-routes.js.map