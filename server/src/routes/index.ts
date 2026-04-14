import { Router } from "express";

import authRoutes from "./auth-routes.js";
import instituteRoutes from "./institute-routes.js";
import instructorRoutes from "./instructor-route.js";
import courseRoutes from "./course-routes.js";
import categoryRoutes from "./category-routes.js";
import enrollmentRoutes from "./enrollment-routes.js";
import paymentRoutes from "./payment-routes.js";
import reviewRoutes from "./review-routes.js";
import notificationRoutes from "./notification-routes.js";
import supportRoutes from "./support-routes.js";
import bundleRoutes from "./bundle-routes.js";
import subscriptionRoutes from "./subscription-routes.js";
import tagRoutes from "./tag-routes.js";
import discussionRoutes from "./discussion-routes.js";
import analyticsRoutes from "./analytics-routes.js";
import studentRoutes from "./student-routes.js";
import chatRoutes from "./chat-routes.js";
import contactRoutes from "./contact-routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/institute", instituteRoutes);
router.use("/instructor", instructorRoutes);
router.use("/course", courseRoutes);
router.use("/category", categoryRoutes);
router.use("/enrollment", enrollmentRoutes);
router.use("/payment", paymentRoutes);
router.use("/review", reviewRoutes);
router.use("/notification", notificationRoutes);
router.use("/support", supportRoutes);
router.use("/bundle", bundleRoutes);
router.use("/subscription", subscriptionRoutes);
router.use("/tag", tagRoutes);
router.use("/discussion", discussionRoutes);
router.use("/analytics", analyticsRoutes);
router.use("/student", studentRoutes);
router.use("/chat", chatRoutes);
router.use("/contact", contactRoutes);

export default router;
