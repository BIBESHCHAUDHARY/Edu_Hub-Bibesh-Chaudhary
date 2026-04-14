import { Router } from "express";
import { requireAdmin } from "../middlewares/require-admin.js";
import { listInstitutes, listInstitutesPublic } from "../controllers/institute-controller.js";
const router = Router();
router.get("/list", requireAdmin, listInstitutes);
router.get("/public/list", listInstitutesPublic);
export default router;
//# sourceMappingURL=institute-routes.js.map