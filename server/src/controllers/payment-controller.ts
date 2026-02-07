import crypto from "crypto";
import pool from "../config/db.js";
import type { Request, Response } from "express";
import type { CreatePaymentBody } from "../types/payment.js";

const KHALTI_SECRET = process.env.KHALTI_SECRET_KEY;
const KHALTI_BASE =
  process.env.KHALTI_BASE_URL || "https://dev.khalti.com/api/v2";
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

const ESEWA_SECRET = process.env.ESEWA_SECRET_KEY; // esewa secret key test garxa
const ESEWA_PRODUCT_CODE = process.env.ESEWA_PRODUCT_CODE || "EPAYTEST"; // esewa product code test garxa
const ESEWA_FORM_URL = // esewa form url test garxa
  process.env.ESEWA_FORM_URL ||
  "https://rc-epay.esewa.com.np/api/epay/main/v2/form";
// Status API: uat can be unreachable (ENOTFOUND); rc-epay is same test env as form
const ESEWA_STATUS_URL =
  process.env.ESEWA_STATUS_URL ||
  "https://rc-epay.esewa.com.np/api/epay/transaction/status"; //esewa verify garney api url

export const createPayment = async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const studentId = req.user.specificId;
  if (!studentId)
    return res.status(403).json({ message: "Student profile not found" });

  const {
    course_id,
    bundle_id,
    amount,
    provider,
    provider_payment_id,
    status,
    metadata,
  }: CreatePaymentBody = req.body;
  if (!amount || !provider || !status)
    return res
      .status(400)
      .json({ message: "amount, provider, status required" });
  if (!course_id && !bundle_id)
    return res.status(400).json({ message: "course_id or bundle_id required" });

  try {
    // payments ma record रrakhxa metadata object भए JSON stringify गरेर राख्छ
    const { rows } = await pool.query(
      `INSERT INTO payments (student_id, course_id, bundle_id, amount, provider, provider_payment_id, status, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, student_id, course_id, bundle_id, amount, currency, provider, status, created_at`,
      [
        studentId,
        course_id ?? null,
        bundle_id ?? null,
        amount,
        provider,
        provider_payment_id ?? null,
        status,
        metadata ? JSON.stringify(metadata) : "{}",
      ]
    );
    res.status(201).json({ payment: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

/** yo endpoint lai pathara paymenturl+pidx frontend redirect garna sakixa */
export const initiateKhaltiPayment = async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const studentId = req.user.specificId;
  const { course_id } = req.body;
  if (!course_id)
    return res.status(400).json({ message: "course_id required" });
  if (!KHALTI_SECRET) //secret xaena bhaney khalti configured xaena
    return res.status(503).json({ message: "Khalti is not configured" });

  try {
    const { rows: courseRows } = await pool.query(
      "SELECT id, title, price FROM courses WHERE id = $1 AND is_active = TRUE", //course price nikalney
      [course_id]
    );
    if (courseRows.length === 0)
      return res.status(404).json({ message: "Course not found" });
    const course = courseRows[0];
    const priceNPR = Number(course.price ?? 0);
    if (priceNPR <= 0)
      return res
        .status(400)
        .json({ message: "Course is free; enroll directly" });
    const amountPaisa = Math.round(priceNPR * 100);
    if (amountPaisa < 1000)
      return res.status(400).json({ message: "Khalti minimum is NPR 10" });

    const purchaseOrderId = `edu_course_${course_id}_${studentId}_${Date.now()}`; //unique purchase id banayo ani khalti payment paxi yahi return_url ma redirect hunxa
    const returnUrl = `${CLIENT_URL}/dashboard/student/payment/return`;
    const websiteUrl = CLIENT_URL;

    const initRes = await fetch(`${KHALTI_BASE}/epayment/initiate/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Key ${KHALTI_SECRET}`,
      },
      body: JSON.stringify({
        return_url: returnUrl,
        website_url: websiteUrl,
        amount: amountPaisa,
        purchase_order_id: purchaseOrderId,
        purchase_order_name: String(course.title).slice(0, 255),
      }),
    });
    const data = (await initRes.json()) as {
      payment_url?: string;
      pidx?: string;
      detail?: string;
    };
    if (!initRes.ok) {
      return res
        .status(400)
        .json({ message: data.detail || "Khalti initiation failed" });
    }
    if (!data.payment_url || !data.pidx) {
      return res.status(500).json({ message: "Invalid response from Khalti" });
    }
    res.json({
      payment_url: data.payment_url,
      pidx: data.pidx,
      amount: amountPaisa,
      course_id: Number(course_id),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

/** Verify with Khalti lookup, then create payment + enrollment. Expects pidx, course_id, amount (paisa). */
export const confirmKhaltiPayment = async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const studentId = req.user.specificId;
  const { pidx, course_id, amount } = req.body; //khalti reference pidx
  if (!pidx || !course_id || amount == null)
    return res
      .status(400)
      .json({ message: "pidx, course_id, amount required" });
  if (!KHALTI_SECRET)
    return res.status(503).json({ message: "Khalti is not configured" });

  try {
    const lookupRes = await fetch(`${KHALTI_BASE}/epayment/lookup/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Key ${KHALTI_SECRET}`,
      },
      body: JSON.stringify({ pidx }),
    });
    const lookup = (await lookupRes.json()) as {
      status?: string;
      total_amount?: number;
      transaction_id?: string;
      detail?: string;
    };
    if (!lookupRes.ok) {
      return res
        .status(400)
        .json({ message: lookup.detail || "Khalti lookup failed" });
    }
    if (lookup.status !== "Completed") {
      return res.status(400).json({ message: "Payment not completed" });
    }
    const paidPaisa = Number(lookup.total_amount);
    const expectedPaisa = Number(amount);
    if (paidPaisa !== expectedPaisa) {
      return res.status(400).json({ message: "Amount mismatch" });
    }

    const amountNPR = paidPaisa / 100;
    const transactionId = lookup.transaction_id || pidx;

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const { rows: payRows } = await client.query(
        `INSERT INTO payments (student_id, course_id, amount, provider, provider_payment_id, status, metadata)
         VALUES ($1, $2, $3, 'khalti', $4, 'completed', $5)
         RETURNING id`, //Payment insert safaL VAYAI enroll fail vayai bhney inconsistent huntheyo, tesley  BEGIN/COMMIT।
        [
          studentId,
          Number(course_id),
          amountNPR,
          transactionId,
          JSON.stringify({ pidx, ...lookup }),
        ]
      );
      await client.query(
        `INSERT INTO enrollments (student_id, course_id) VALUES ($1, $2) ON CONFLICT (student_id, course_id) DO NOTHING`,
        [studentId, Number(course_id)] //Payment insert safaL VAYAI enroll fail vayai bhney inconsistent huntheyo, tesley  BEGIN/COMMIT।
      );
      await client.query("COMMIT");
      res.status(201).json({ payment: payRows[0], enrolled: true });
    } catch (err) {
      await client.query("ROLLBACK");
      console.error(err);
      res.status(500).json({ message: "Server error" });
    } finally {
      client.release();
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

/** eSewa HMAC-SHA256 signature: total_amount,transaction_uuid,product_code */
// esewa signature generate garxa
function esewaSignature(
  totalAmount: string,
  transactionUuid: string,
  productCode: string,
  secret: string
): string {
  const message = `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${productCode}`; 
  const hmac = crypto.createHmac("sha256", secret);//yahai signature eSewa form submission ma chainxa
  hmac.update(message);
  return hmac.digest("base64");
}

/** Initiate eSewa ePay: returns form URL and form data for frontend to POST. Amount in NPR. */
export const initiateEsewaPayment = async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const studentId = req.user.specificId;
  const { course_id } = req.body;
  if (!course_id)
    return res.status(400).json({ message: "course_id required" });
  if (!ESEWA_SECRET)
    return res.status(503).json({ message: "eSewa is not configured" });

  try {
    const { rows: courseRows } = await pool.query(
      "SELECT id, title, price FROM courses WHERE id = $1 AND is_active = TRUE",
      [course_id]
    );
    if (courseRows.length === 0)
      return res.status(404).json({ message: "Course not found" });
    const course = courseRows[0];
    const priceNPR = Number(course.price ?? 0);
    if (priceNPR <= 0)
      return res
        .status(400)
        .json({ message: "Course is free; enroll directly" });

     //transaction uuid
    const transactionUuid = `edu-course-${course_id}-${studentId}-${Date.now()}`;
    //Amount + signature
    const totalAmount = String(Number(priceNPR.toFixed(2)));
    const taxAmount = "0";
    const productServiceCharge = "0";
    const productDeliveryCharge = "0";
    const amount = totalAmount;
    // Don't add ?provider=esewa — eSewa appends ?data=..., which would make URL ?provider=esewa?data=... (broken)
    //success/failure urls
    const successUrl = `${CLIENT_URL}/dashboard/student/payment/return`;
    const failureUrl = `${CLIENT_URL}/dashboard/student/payment/return?failed=1`;
    const signedFieldNames = "total_amount,transaction_uuid,product_code";
    const signature = esewaSignature(
      totalAmount,
      transactionUuid,
      ESEWA_PRODUCT_CODE,
      ESEWA_SECRET
    );

    res.json({
      esewa_form_url: ESEWA_FORM_URL,
      course_id: Number(course_id),
      form_data: {
        amount,
        tax_amount: taxAmount,
        total_amount: totalAmount,
        transaction_uuid: transactionUuid,
        product_code: ESEWA_PRODUCT_CODE,
        product_service_charge: productServiceCharge,
        product_delivery_charge: productDeliveryCharge,
        success_url: successUrl,
        failure_url: failureUrl,
        signed_field_names: signedFieldNames,
        signature,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

/** Verify with eSewa status API, then create payment + enrollment. Expects transaction_uuid, course_id, total_amount (NPR). */
export const confirmEsewaPayment = async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const studentId = req.user.specificId;
  const { transaction_uuid, course_id, total_amount } = req.body;
  if (!transaction_uuid || !course_id || total_amount == null)
    return res.status(400).json({
      message: "transaction_uuid, course_id, total_amount required",
    });
  if (!ESEWA_SECRET)
    return res.status(503).json({ message: "eSewa is not configured" });

  const statusUrl = new URL(ESEWA_STATUS_URL); 
  statusUrl.searchParams.set("product_code", ESEWA_PRODUCT_CODE);
  statusUrl.searchParams.set("total_amount", String(total_amount));
  statusUrl.searchParams.set("transaction_uuid", transaction_uuid);

  type Lookup = { 
    status?: string;
    totalAmount?: number;
    total_amount?: number;
    refId?: string;
    ref_id?: string;
    error_message?: string;
  };

  let lookup: Lookup;
  let statusRes: Awaited<ReturnType<typeof fetch>>; //lookup.status COMPLETE hunu parxa
  try {
    statusRes = await fetch(statusUrl.toString());
    lookup = (await statusRes.json()) as unknown as Lookup;
  } catch (fetchErr) {
    // uat.esewa.com.np often ENOTFOUND; retry on rc-epay (same test env as form)
    if (ESEWA_STATUS_URL.includes("uat.esewa")) {
      try {
        const fallback = new URL(
          "https://rc-epay.esewa.com.np/api/epay/transaction/status"
        );
        fallback.searchParams.set("product_code", ESEWA_PRODUCT_CODE);
        fallback.searchParams.set("total_amount", String(total_amount));
        fallback.searchParams.set("transaction_uuid", transaction_uuid);
        statusRes = await fetch(fallback.toString());
        lookup = (await statusRes.json()) as unknown as Lookup;
      } catch {
        console.error("eSewa status fetch failed:", fetchErr);
        return res.status(502).json({
          message:
            "Could not verify payment with eSewa. Check My Courses or contact support.",
        });
      }
    } else {
      console.error("eSewa status fetch failed:", fetchErr);
      return res.status(502).json({
        message:
          "Could not verify payment with eSewa. Check My Courses or contact support.",
      });
    }
  }

  try {
    if (!statusRes.ok) {
      return res.status(400).json({
        message: lookup.error_message || "eSewa status check failed",
      });
    }
    const lookupStatus = String(lookup.status || "").toUpperCase();
    if (lookupStatus !== "COMPLETE") {
      return res.status(400).json({ message: "Payment not completed" });
    }
    const paidAmount = Number(lookup.totalAmount ?? lookup.total_amount ?? 0);
    const expectedAmount = Number(total_amount);
    if (paidAmount !== expectedAmount) {
      return res.status(400).json({ message: "Amount mismatch" });
    }

    const transactionId = lookup.refId ?? lookup.ref_id ?? transaction_uuid;

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const { rows: payRows } = await client.query(
        `INSERT INTO payments (student_id, course_id, amount, provider, provider_payment_id, status, metadata)
         VALUES ($1, $2, $3, 'esewa', $4, 'completed', $5)
         RETURNING id`,
        [
          studentId,
          Number(course_id),
          paidAmount,
          transactionId,
          JSON.stringify({ transaction_uuid, ...lookup }),
        ]
      );
      await client.query(
        `INSERT INTO enrollments (student_id, course_id) VALUES ($1, $2) ON CONFLICT (student_id, course_id) DO NOTHING`,
        [studentId, Number(course_id)]
      );
      await client.query("COMMIT");
      res.status(201).json({ payment: payRows[0], enrolled: true });
    } catch (err) {
      await client.query("ROLLBACK");
      console.error(err);
      res.status(500).json({ message: "Server error" });
    } finally {
      client.release();
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// export const listPaymentsByStudent = async (req: Request, res: Response) => { //student ko payment history
//   if (!req.user) return res.status(401).json({ message: "Unauthorized" });
//   const studentId = req.user.specificId;
//   if (!studentId)
//     return res.status(403).json({ message: "Student profile not found" });

//   try {
//     const { rows } = await pool.query(
//       `SELECT p.id, p.course_id, p.bundle_id, p.amount, p.provider, p.status, p.created_at, c.title AS course_title
//        FROM payments p
//        LEFT JOIN courses c ON p.course_id = c.id
//        WHERE p.student_id = $1 ORDER BY p.created_at DESC`,
//       [studentId]
//     );
//     res.json({ payments: rows });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };

export const listAllPayments = async (req: Request, res: Response) => { //admin only
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  if (req.user.role !== "admin")
    return res.status(403).json({ message: "Access denied" });

  try {
    const { rows } = await pool.query(
      `SELECT p.id, p.student_id, p.course_id, p.amount, p.provider, p.status, p.created_at,
              u.full_name AS student_name, u.email AS student_email, c.title AS course_title
       FROM payments p
       JOIN users u ON (SELECT user_id FROM students WHERE id = p.student_id) = u.id
       LEFT JOIN courses c ON p.course_id = c.id
       ORDER BY p.created_at DESC`
    );
    res.json({ payments: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const revenueByInstitute = async (req: Request, res: Response) => { //institute revenue + list
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const instituteId = req.user.instituteId ?? req.user.specificId;
  if (!instituteId)
    return res.status(403).json({ message: "Institute not found" });

  try {
    const { rows } = await pool.query(
      `SELECT p.id, p.amount, p.status, p.created_at, c.title AS course_title,
              u.full_name AS student_name
       FROM payments p
       JOIN courses c ON p.course_id = c.id AND c.institute_id = $1
       JOIN students s ON p.student_id = s.id
       JOIN users u ON s.user_id = u.id
       WHERE p.status = 'completed'
       ORDER BY p.created_at DESC`,
      [instituteId]
    );
    const summary = await pool.query(
      `SELECT COALESCE(SUM(p.amount), 0) AS total_revenue
       FROM payments p
       JOIN courses c ON p.course_id = c.id AND c.institute_id = $1
       WHERE p.status = 'completed'`,
      [instituteId]
    );
    res.json({
      payments: rows,
      totalRevenue: summary.rows[0]?.total_revenue ?? 0,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
