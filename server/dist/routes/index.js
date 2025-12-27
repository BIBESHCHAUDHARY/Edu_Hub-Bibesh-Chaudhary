import { Router } from "express";
import authRoutes from "./auth-routes.js";
import instituteRoutes from "./institue-routes.js";
import instructorRoutes from "./instructor-route.js";
const router = Router();
router.use("/auth", authRoutes);
router.use("/institute", instituteRoutes);
router.use("/instructor", instructorRoutes);
export default router;
//# sourceMappingURL=index.js.map