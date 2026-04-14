import { Router } from "express";
import { requireStudent } from "../middlewares/require-student.js";
import { requireInstitute } from "../middlewares/require-institute.js";
import { requireActiveSubscription } from "../middlewares/require-active-subscription.js";
import { requireAdmin } from "../middlewares/require-admin.js";
import { requireInstructor } from "../middlewares/require-instructor.js";
import {
  createPayment,
  initiateKhaltiPayment,
  confirmKhaltiPayment,
  initiateKhaltiBundlePayment,
  confirmKhaltiBundlePayment,
  initiateEsewaPayment,
  confirmEsewaPayment,
  initiateEsewaBundlePayment,
  confirmEsewaBundlePayment,
  listPaymentsByStudent,
  listPayoutsByInstructor,
  listAllPayments,
  revenueByInstitute,
} from "../controllers/payment-controller.js";

const router = Router();

router.post("/create", requireStudent, createPayment);
router.post("/khalti/initiate", requireStudent, initiateKhaltiPayment);
router.post("/khalti/confirm", requireStudent, confirmKhaltiPayment);
router.post(
  "/khalti/bundle/initiate",
  requireStudent,
  initiateKhaltiBundlePayment
);
router.post(
  "/khalti/bundle/confirm",
  requireStudent,
  confirmKhaltiBundlePayment
);
router.post("/esewa/initiate", requireStudent, initiateEsewaPayment);
router.post("/esewa/confirm", requireStudent, confirmEsewaPayment);
router.post(
  "/esewa/bundle/initiate",
  requireStudent,
  initiateEsewaBundlePayment
);
router.post(
  "/esewa/bundle/confirm",
  requireStudent,
  confirmEsewaBundlePayment
);
router.get("/my", requireStudent, listPaymentsByStudent);
router.get("/instructor/payouts", requireInstructor, listPayoutsByInstructor);
router.get("/admin/all", requireAdmin, listAllPayments);
router.get("/institute/revenue", requireInstitute, requireActiveSubscription, revenueByInstitute);

export default router;
