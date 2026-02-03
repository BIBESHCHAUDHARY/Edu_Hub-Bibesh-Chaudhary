import { Router } from "express";
import { requireAuth } from "../middlewares/require-auth.js";
import { listMyNotifications, markRead, } from "../controllers/notification-controller.js";
const router = Router();
router.use(requireAuth);
router.get("/my", listMyNotifications);
router.patch("/:id/read", markRead);
export default router;
//# sourceMappingURL=notification-routes.js.map