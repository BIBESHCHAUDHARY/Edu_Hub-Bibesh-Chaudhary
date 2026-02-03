import { Router } from "express";
import { requireStudent } from "../middlewares/require-student.js";
import { requireInstitute } from "../middlewares/require-institute.js";
import { requireAdmin } from "../middlewares/require-admin.js";
import { createPayment, initiateKhaltiPayment, confirmKhaltiPayment, initiateEsewaPayment, confirmEsewaPayment, listPaymentsByStudent, listAllPayments, revenueByInstitute, } from "../controllers/payment-controller.js";
const router = Router();
router.post("/create", requireStudent, createPayment);
router.post("/khalti/initiate", requireStudent, initiateKhaltiPayment);
router.post("/khalti/confirm", requireStudent, confirmKhaltiPayment);
router.post("/esewa/initiate", requireStudent, initiateEsewaPayment);
router.post("/esewa/confirm", requireStudent, confirmEsewaPayment);
router.get("/my", requireStudent, listPaymentsByStudent);
router.get("/admin/all", requireAdmin, listAllPayments);
router.get("/institute/revenue", requireInstitute, revenueByInstitute);
export default router;
//# sourceMappingURL=payment-routes.js.map