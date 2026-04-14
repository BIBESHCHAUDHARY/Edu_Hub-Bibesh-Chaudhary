import { Router } from "express";
import { requireAdmin } from "../middlewares/require-admin.js";
import { requireAuth } from "../middlewares/require-auth.js";
import { createTicket, listMyTickets, listAllTickets, replyTicket, } from "../controllers/support-controller.js";
const router = Router();
router.post("/create", requireAuth, createTicket);
router.get("/my", requireAuth, listMyTickets);
router.get("/admin/all", requireAdmin, listAllTickets);
router.patch("/:id/reply", requireAdmin, replyTicket);
export default router;
//# sourceMappingURL=support-routes.js.map