import { Router } from "express";
import { requireAdmin } from "../middlewares/require-admin.js";
import { createTicket, listMyTickets, listAllTickets, replyTicket, } from "../controllers/support-controller.js";
const router = Router();
router.post("/create", createTicket);
router.get("/my", listMyTickets);
router.get("/admin/all", requireAdmin, listAllTickets);
router.patch("/:id/reply", requireAdmin, replyTicket);
export default router;
//# sourceMappingURL=support-routes.js.map