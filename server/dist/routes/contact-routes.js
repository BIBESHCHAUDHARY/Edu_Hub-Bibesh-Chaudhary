import { Router } from "express";
import { requireAdmin } from "../middlewares/require-admin.js";
import { listAllContactSubmissions, submitContact, } from "../controllers/contact-controller.js";
const router = Router();
router.post("/submit", submitContact);
router.get("/admin/all", requireAdmin, listAllContactSubmissions);
export default router;
//# sourceMappingURL=contact-routes.js.map