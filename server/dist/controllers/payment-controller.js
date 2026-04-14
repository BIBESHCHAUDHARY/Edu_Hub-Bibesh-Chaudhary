import crypto from "crypto";
import pool from "../config/db.js";
const KHALTI_SECRET = process.env.KHALTI_SECRET_KEY;
const KHALTI_BASE = process.env.KHALTI_BASE_URL || "https://dev.khalti.com/api/v2";
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";
const ESEWA_SECRET = process.env.ESEWA_SECRET_KEY;
const ESEWA_PRODUCT_CODE = process.env.ESEWA_PRODUCT_CODE || "EPAYTEST";
const ESEWA_FORM_URL = process.env.ESEWA_FORM_URL ||
    "https://rc-epay.esewa.com.np/api/epay/main/v2/form";
// Status API: uat can be unreachable (ENOTFOUND); rc-epay is same test env as form
const ESEWA_STATUS_URL = process.env.ESEWA_STATUS_URL ||
    "https://rc-epay.esewa.com.np/api/epay/transaction/status";
export const createPayment = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const studentId = req.user.specificId;
    if (!studentId)
        return res.status(403).json({ message: "Student profile not found" });
    const { course_id, bundle_id, amount, provider, provider_payment_id, status, metadata, } = req.body;
    if (!amount || !provider || !status)
        return res
            .status(400)
            .json({ message: "amount, provider, status required" });
    if (!course_id && !bundle_id)
        return res.status(400).json({ message: "course_id or bundle_id required" });
    try {
        const { rows } = await pool.query(`INSERT INTO payments (student_id, course_id, bundle_id, amount, provider, provider_payment_id, status, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, student_id, course_id, bundle_id, amount, currency, provider, status, created_at`, [
            studentId,
            course_id ?? null,
            bundle_id ?? null,
            amount,
            provider,
            provider_payment_id ?? null,
            status,
            metadata ? JSON.stringify(metadata) : "{}",
        ]);
        res.status(201).json({ payment: rows[0] });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
/** Initiate Khalti ePayment: returns payment_url for redirect. Amount in paisa. */
export const initiateKhaltiPayment = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const studentId = req.user.specificId;
    if (studentId == null)
        return res.status(403).json({ message: "Student profile not found" });
    const { course_id } = req.body;
    if (!course_id)
        return res.status(400).json({ message: "course_id required" });
    if (!KHALTI_SECRET)
        return res.status(503).json({ message: "Khalti is not configured" });
    try {
        const { rows: courseRows } = await pool.query("SELECT id, title, price, max_students FROM courses WHERE id = $1 AND is_active = TRUE", [course_id]);
        if (courseRows.length === 0)
            return res.status(404).json({ message: "Course not found" });
        const course = courseRows[0];
        const priceNPR = Number(course.price ?? 0);
        if (priceNPR <= 0)
            return res
                .status(400)
                .json({ message: "Course is free; enroll directly" });
        const maxStudents = course.max_students != null ? Number(course.max_students) : null;
        if (maxStudents != null) {
            const { rows: countRows } = await pool.query("SELECT COUNT(*) AS count FROM enrollments WHERE course_id = $1", [course_id]);
            const enrolledCount = Number(countRows[0]?.count ?? 0);
            if (enrolledCount >= maxStudents)
                return res.status(409).json({
                    message: "Course is full. Maximum number of students reached.",
                });
        }
        const amountPaisa = Math.round(priceNPR * 100);
        if (amountPaisa < 1000)
            return res.status(400).json({ message: "Khalti minimum is NPR 10" });
        const purchaseOrderId = `edu_course_${course_id}_${studentId}_${Date.now()}`;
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
        const data = (await initRes.json());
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
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
/** Initiate Khalti bundle payment: returns payment_url for redirect. Amount in paisa. */
export const initiateKhaltiBundlePayment = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const studentId = req.user.specificId;
    if (studentId == null)
        return res.status(403).json({ message: "Student profile not found" });
    const { bundle_id } = req.body;
    if (!bundle_id)
        return res.status(400).json({ message: "bundle_id required" });
    if (!KHALTI_SECRET)
        return res.status(503).json({ message: "Khalti is not configured" });
    try {
        const { rows: bundleRows } = await pool.query(`SELECT id, name, price, is_active FROM bundles WHERE id = $1`, [bundle_id]);
        if (bundleRows.length === 0)
            return res.status(404).json({ message: "Bundle not found" });
        const bundle = bundleRows[0];
        if (!bundle.is_active)
            return res
                .status(400)
                .json({ message: "Bundle is not available for purchase" });
        const priceNPR = Number(bundle.price ?? 0);
        if (priceNPR <= 0)
            return res
                .status(400)
                .json({ message: "Bundle is free; enroll via courses" });
        const amountPaisa = Math.round(priceNPR * 100);
        if (amountPaisa < 1000)
            return res.status(400).json({ message: "Khalti minimum is NPR 10" });
        const purchaseOrderId = `bundle_${bundle_id}_${studentId}_${Date.now()}`;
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
                purchase_order_name: String(bundle.name).slice(0, 255),
            }),
        });
        const data = (await initRes.json());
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
            bundle_id: Number(bundle_id),
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
/** Verify with Khalti lookup, then create bundle payment + enrollments. Expects pidx, bundle_id, amount (paisa). */
export const confirmKhaltiBundlePayment = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const studentId = req.user.specificId;
    if (studentId == null)
        return res.status(403).json({ message: "Student profile not found" });
    const { pidx, bundle_id, amount } = req.body;
    if (!pidx || !bundle_id || amount == null)
        return res
            .status(400)
            .json({ message: "pidx, bundle_id, amount required" });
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
        const lookup = (await lookupRes.json());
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
            const { rows: bundleRows } = await client.query(`SELECT id, name, price, is_active, course_ids
         FROM bundles WHERE id = $1`, [bundle_id]);
            if (bundleRows.length === 0) {
                await client.query("ROLLBACK");
                return res.status(404).json({ message: "Bundle not found" });
            }
            const bundle = bundleRows[0];
            if (!bundle.is_active) {
                await client.query("ROLLBACK");
                return res
                    .status(400)
                    .json({ message: "Bundle is not available for purchase" });
            }
            const bundlePrice = Number(bundle.price ?? 0);
            if (bundlePrice <= 0) {
                await client.query("ROLLBACK");
                return res.status(400).json({ message: "Bundle has no price" });
            }
            const courseIds = Array.isArray(bundle.course_ids)
                ? bundle.course_ids
                : [];
            if (courseIds.length === 0) {
                await client.query("ROLLBACK");
                return res
                    .status(400)
                    .json({ message: "Bundle has no courses configured" });
            }
            // Ensure all courses exist and have capacity (if max_students is set)
            const { rows: courseRows } = await client.query(`SELECT id, title, max_students
         FROM courses
         WHERE id = ANY($1::int[]) AND is_active = TRUE`, [courseIds]);
            if (courseRows.length !== courseIds.length) {
                await client.query("ROLLBACK");
                return res
                    .status(400)
                    .json({ message: "One or more courses in bundle are unavailable" });
            }
            for (const course of courseRows) {
                if (course.max_students != null) {
                    const { rows: countRows } = await client.query("SELECT COUNT(*) AS count FROM enrollments WHERE course_id = $1", [course.id]);
                    const enrolledCount = Number(countRows[0]?.count ?? 0);
                    const maxStudents = Number(course.max_students);
                    if (enrolledCount >= maxStudents) {
                        await client.query("ROLLBACK");
                        return res.status(409).json({
                            message: "One or more courses in this bundle are full. Maximum number of students reached.",
                        });
                    }
                }
            }
            const { rows: payRows } = await client.query(`INSERT INTO payments (student_id, bundle_id, amount, provider, provider_payment_id, status, metadata)
         VALUES ($1, $2, $3, 'khalti', $4, 'completed', $5)
         RETURNING id`, [
                studentId,
                bundle.id,
                amountNPR,
                transactionId,
                JSON.stringify({ pidx, ...lookup }),
            ]);
            const enrolledCourseIds = [];
            for (const course of courseRows) {
                const result = await client.query(`INSERT INTO enrollments (student_id, course_id)
           VALUES ($1, $2)
           ON CONFLICT (student_id, course_id) DO NOTHING`, [studentId, course.id]);
                if ((result.rowCount ?? 0) > 0) {
                    enrolledCourseIds.push(course.id);
                    try {
                        const { emitCourseEnrolled } = await import("../utils/emit-enrollment.js");
                        await emitCourseEnrolled(studentId, course.id, String(course.title ?? "Course"));
                    }
                    catch (e) {
                        console.error("Failed to emit course-enrolled for bundle:", e);
                    }
                }
            }
            await client.query("COMMIT");
            res.status(201).json({
                payment: payRows[0],
                enrolledCourses: enrolledCourseIds,
            });
        }
        catch (err) {
            await client.query("ROLLBACK");
            throw err;
        }
        finally {
            client.release();
        }
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
/** Verify with Khalti lookup, then create payment + enrollment. Expects pidx, course_id, amount (paisa). */
export const confirmKhaltiPayment = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const studentId = req.user.specificId;
    if (studentId == null)
        return res.status(403).json({ message: "Student profile not found" });
    const { pidx, course_id, amount } = req.body;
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
        const lookup = (await lookupRes.json());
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
            const courseIdNum = Number(course_id);
            const { rows: courseRows } = await client.query("SELECT id, title, max_students, instructor_id FROM courses WHERE id = $1", [courseIdNum]);
            if (courseRows.length > 0 && courseRows[0].max_students != null) {
                const maxStudents = Number(courseRows[0].max_students);
                const { rows: countRows } = await client.query("SELECT COUNT(*) AS count FROM enrollments WHERE course_id = $1", [courseIdNum]);
                const enrolledCount = Number(countRows[0]?.count ?? 0);
                if (enrolledCount >= maxStudents) {
                    await client.query("ROLLBACK");
                    return res.status(409).json({
                        message: "Course is full. Maximum number of students reached.",
                    });
                }
            }
            const { rows: payRows } = await client.query(`INSERT INTO payments (student_id, course_id, amount, provider, provider_payment_id, status, metadata)
         VALUES ($1, $2, $3, 'khalti', $4, 'completed', $5)
         RETURNING id`, [
                studentId,
                courseIdNum,
                amountNPR,
                transactionId,
                JSON.stringify({ pidx, ...lookup }),
            ]);
            await client.query(`INSERT INTO enrollments (student_id, course_id) VALUES ($1, $2) ON CONFLICT (student_id, course_id) DO NOTHING`, [studentId, courseIdNum]);
            const instructorId = courseRows[0]?.instructor_id != null
                ? Number(courseRows[0].instructor_id)
                : null;
            if (instructorId != null && amountNPR > 0) {
                const instructorAmount = Math.round(amountNPR * 0.5 * 100) / 100;
                await client.query(`INSERT INTO instructor_payouts (payment_id, instructor_id, amount) VALUES ($1, $2, $3)`, [payRows[0].id, instructorId, instructorAmount]);
            }
            await client.query("COMMIT");
            const courseTitle = String(courseRows[0]?.title ?? "Course");
            const { emitCourseEnrolled } = await import("../utils/emit-enrollment.js");
            await emitCourseEnrolled(studentId, courseIdNum, courseTitle);
            res.status(201).json({ payment: payRows[0], enrolled: true });
        }
        catch (err) {
            await client.query("ROLLBACK");
            console.error(err);
            res.status(500).json({ message: "Server error" });
        }
        finally {
            client.release();
        }
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
/** eSewa HMAC-SHA256 signature: total_amount,transaction_uuid,product_code */
function esewaSignature(totalAmount, transactionUuid, productCode, secret) {
    const message = `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${productCode}`;
    const hmac = crypto.createHmac("sha256", secret);
    hmac.update(message);
    return hmac.digest("base64");
}
/** Initiate eSewa ePay: returns form URL and form data for frontend to POST. Amount in NPR. */
export const initiateEsewaPayment = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const studentId = req.user.specificId;
    if (studentId == null)
        return res.status(403).json({ message: "Student profile not found" });
    const { course_id } = req.body;
    if (!course_id)
        return res.status(400).json({ message: "course_id required" });
    if (!ESEWA_SECRET)
        return res.status(503).json({ message: "eSewa is not configured" });
    try {
        const { rows: courseRows } = await pool.query("SELECT id, title, price, max_students FROM courses WHERE id = $1 AND is_active = TRUE", [course_id]);
        if (courseRows.length === 0)
            return res.status(404).json({ message: "Course not found" });
        const course = courseRows[0];
        const priceNPR = Number(course.price ?? 0);
        if (priceNPR <= 0)
            return res
                .status(400)
                .json({ message: "Course is free; enroll directly" });
        const maxStudents = course.max_students != null ? Number(course.max_students) : null;
        if (maxStudents != null) {
            const { rows: countRows } = await pool.query("SELECT COUNT(*) AS count FROM enrollments WHERE course_id = $1", [course_id]);
            const enrolledCount = Number(countRows[0]?.count ?? 0);
            if (enrolledCount >= maxStudents)
                return res.status(409).json({
                    message: "Course is full. Maximum number of students reached.",
                });
        }
        const transactionUuid = `edu-course-${course_id}-${studentId}-${Date.now()}`;
        const totalAmount = String(Number(priceNPR.toFixed(2)));
        const taxAmount = "0";
        const productServiceCharge = "0";
        const productDeliveryCharge = "0";
        const amount = totalAmount;
        // Don't add ?provider=esewa — eSewa appends ?data=..., which would make URL ?provider=esewa?data=... (broken)
        const successUrl = `${CLIENT_URL}/dashboard/student/payment/return`;
        const failureUrl = `${CLIENT_URL}/dashboard/student/payment/return?failed=1`;
        const signedFieldNames = "total_amount,transaction_uuid,product_code";
        const signature = esewaSignature(totalAmount, transactionUuid, ESEWA_PRODUCT_CODE, ESEWA_SECRET);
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
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
/** Verify with eSewa status API, then create payment + enrollment. Expects transaction_uuid, course_id, total_amount (NPR). */
export const confirmEsewaPayment = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const studentId = req.user.specificId;
    if (studentId == null)
        return res.status(403).json({ message: "Student profile not found" });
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
    let lookup;
    let statusRes;
    try {
        statusRes = await fetch(statusUrl.toString());
        lookup = (await statusRes.json());
    }
    catch (fetchErr) {
        // uat.esewa.com.np often ENOTFOUND; retry on rc-epay (same test env as form)
        if (ESEWA_STATUS_URL.includes("uat.esewa")) {
            try {
                const fallback = new URL("https://rc-epay.esewa.com.np/api/epay/transaction/status");
                fallback.searchParams.set("product_code", ESEWA_PRODUCT_CODE);
                fallback.searchParams.set("total_amount", String(total_amount));
                fallback.searchParams.set("transaction_uuid", transaction_uuid);
                statusRes = await fetch(fallback.toString());
                lookup = (await statusRes.json());
            }
            catch {
                console.error("eSewa status fetch failed:", fetchErr);
                return res.status(502).json({
                    message: "Could not verify payment with eSewa. Check My Courses or contact support.",
                });
            }
        }
        else {
            console.error("eSewa status fetch failed:", fetchErr);
            return res.status(502).json({
                message: "Could not verify payment with eSewa. Check My Courses or contact support.",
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
            const courseIdNum = Number(course_id);
            const { rows: courseRows } = await client.query("SELECT id, title, max_students, instructor_id FROM courses WHERE id = $1", [courseIdNum]);
            if (courseRows.length > 0 && courseRows[0].max_students != null) {
                const maxStudents = Number(courseRows[0].max_students);
                const { rows: countRows } = await client.query("SELECT COUNT(*) AS count FROM enrollments WHERE course_id = $1", [courseIdNum]);
                const enrolledCount = Number(countRows[0]?.count ?? 0);
                if (enrolledCount >= maxStudents) {
                    await client.query("ROLLBACK");
                    return res.status(409).json({
                        message: "Course is full. Maximum number of students reached.",
                    });
                }
            }
            const { rows: payRows } = await client.query(`INSERT INTO payments (student_id, course_id, amount, provider, provider_payment_id, status, metadata)
         VALUES ($1, $2, $3, 'esewa', $4, 'completed', $5)
         RETURNING id`, [
                studentId,
                courseIdNum,
                paidAmount,
                transactionId,
                JSON.stringify({ transaction_uuid, ...lookup }),
            ]);
            await client.query(`INSERT INTO enrollments (student_id, course_id) VALUES ($1, $2) ON CONFLICT (student_id, course_id) DO NOTHING`, [studentId, courseIdNum]);
            const instructorId = courseRows[0]?.instructor_id != null
                ? Number(courseRows[0].instructor_id)
                : null;
            if (instructorId != null && paidAmount > 0) {
                const instructorAmount = Math.round(paidAmount * 0.5 * 100) / 100;
                await client.query(`INSERT INTO instructor_payouts (payment_id, instructor_id, amount) VALUES ($1, $2, $3)`, [payRows[0].id, instructorId, instructorAmount]);
            }
            await client.query("COMMIT");
            const courseTitle = String(courseRows[0]?.title ?? "Course");
            const { emitCourseEnrolled } = await import("../utils/emit-enrollment.js");
            await emitCourseEnrolled(studentId, courseIdNum, courseTitle);
            res.status(201).json({ payment: payRows[0], enrolled: true });
        }
        catch (err) {
            await client.query("ROLLBACK");
            console.error(err);
            res.status(500).json({ message: "Server error" });
        }
        finally {
            client.release();
        }
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
/** Initiate eSewa payment for a bundle. Returns form URL and form data for frontend to POST. */
export const initiateEsewaBundlePayment = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const studentId = req.user.specificId;
    if (studentId == null)
        return res.status(403).json({ message: "Student profile not found" });
    const { bundle_id } = req.body;
    if (!bundle_id)
        return res.status(400).json({ message: "bundle_id required" });
    if (!ESEWA_SECRET)
        return res.status(503).json({ message: "eSewa is not configured" });
    try {
        const { rows: bundleRows } = await pool.query(`SELECT id, name, price, is_active, course_ids
       FROM bundles WHERE id = $1`, [bundle_id]);
        if (bundleRows.length === 0)
            return res.status(404).json({ message: "Bundle not found" });
        const bundle = bundleRows[0];
        if (!bundle.is_active)
            return res
                .status(400)
                .json({ message: "Bundle is not available for purchase" });
        const priceNPR = Number(bundle.price ?? 0);
        if (priceNPR <= 0)
            return res
                .status(400)
                .json({ message: "Bundle has no price" });
        const courseIds = Array.isArray(bundle.course_ids) ? bundle.course_ids : [];
        if (courseIds.length === 0)
            return res
                .status(400)
                .json({ message: "Bundle has no courses configured" });
        const { rows: courseRows } = await pool.query(`SELECT id, title, max_students FROM courses
       WHERE id = ANY($1::int[]) AND is_active = TRUE`, [courseIds]);
        if (courseRows.length !== courseIds.length)
            return res
                .status(400)
                .json({ message: "One or more courses in bundle are unavailable" });
        for (const course of courseRows) {
            if (course.max_students != null) {
                const { rows: countRows } = await pool.query("SELECT COUNT(*) AS count FROM enrollments WHERE course_id = $1", [course.id]);
                const enrolledCount = Number(countRows[0]?.count ?? 0);
                if (enrolledCount >= Number(course.max_students))
                    return res.status(409).json({
                        message: "One or more courses in this bundle are full. Maximum number of students reached.",
                    });
            }
        }
        const transactionUuid = `edu-bundle-${bundle_id}-${studentId}-${Date.now()}`;
        const totalAmount = String(Number(priceNPR.toFixed(2)));
        const taxAmount = "0";
        const productServiceCharge = "0";
        const productDeliveryCharge = "0";
        const amount = totalAmount;
        const successUrl = `${CLIENT_URL}/dashboard/student/payment/return`;
        const failureUrl = `${CLIENT_URL}/dashboard/student/payment/return?failed=1`;
        const signedFieldNames = "total_amount,transaction_uuid,product_code";
        const signature = esewaSignature(totalAmount, transactionUuid, ESEWA_PRODUCT_CODE, ESEWA_SECRET);
        res.json({
            esewa_form_url: ESEWA_FORM_URL,
            bundle_id: Number(bundle_id),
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
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
/** Verify eSewa bundle payment and create payment + enrollments. Expects transaction_uuid, bundle_id, total_amount (NPR). */
export const confirmEsewaBundlePayment = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const studentId = req.user.specificId;
    if (studentId == null)
        return res.status(403).json({ message: "Student profile not found" });
    const { transaction_uuid, bundle_id, total_amount } = req.body;
    if (!transaction_uuid || !bundle_id || total_amount == null)
        return res.status(400).json({
            message: "transaction_uuid, bundle_id, total_amount required",
        });
    if (!ESEWA_SECRET)
        return res.status(503).json({ message: "eSewa is not configured" });
    const statusUrl = new URL(ESEWA_STATUS_URL);
    statusUrl.searchParams.set("product_code", ESEWA_PRODUCT_CODE);
    statusUrl.searchParams.set("total_amount", String(total_amount));
    statusUrl.searchParams.set("transaction_uuid", transaction_uuid);
    let lookup;
    let statusRes;
    try {
        statusRes = await fetch(statusUrl.toString());
        lookup = (await statusRes.json());
    }
    catch (fetchErr) {
        if (ESEWA_STATUS_URL.includes("uat.esewa")) {
            try {
                const fallback = new URL("https://rc-epay.esewa.com.np/api/epay/transaction/status");
                fallback.searchParams.set("product_code", ESEWA_PRODUCT_CODE);
                fallback.searchParams.set("total_amount", String(total_amount));
                fallback.searchParams.set("transaction_uuid", transaction_uuid);
                statusRes = await fetch(fallback.toString());
                lookup = (await statusRes.json());
            }
            catch {
                console.error("eSewa status fetch failed:", fetchErr);
                return res.status(502).json({
                    message: "Could not verify payment with eSewa. Check My Courses or contact support.",
                });
            }
        }
        else {
            console.error("eSewa status fetch failed:", fetchErr);
            return res.status(502).json({
                message: "Could not verify payment with eSewa. Check My Courses or contact support.",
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
        const bundleIdNum = Number(bundle_id);
        const client = await pool.connect();
        try {
            await client.query("BEGIN");
            const { rows: bundleRows } = await client.query(`SELECT id, name, price, is_active, course_ids
         FROM bundles WHERE id = $1`, [bundleIdNum]);
            if (bundleRows.length === 0) {
                await client.query("ROLLBACK");
                return res.status(404).json({ message: "Bundle not found" });
            }
            const bundle = bundleRows[0];
            if (!bundle.is_active) {
                await client.query("ROLLBACK");
                return res
                    .status(400)
                    .json({ message: "Bundle is not available for purchase" });
            }
            const courseIds = Array.isArray(bundle.course_ids) ? bundle.course_ids : [];
            if (courseIds.length === 0) {
                await client.query("ROLLBACK");
                return res
                    .status(400)
                    .json({ message: "Bundle has no courses configured" });
            }
            const { rows: courseRows } = await client.query(`SELECT id, title, max_students FROM courses
         WHERE id = ANY($1::int[]) AND is_active = TRUE`, [courseIds]);
            if (courseRows.length !== courseIds.length) {
                await client.query("ROLLBACK");
                return res
                    .status(400)
                    .json({ message: "One or more courses in bundle are unavailable" });
            }
            for (const course of courseRows) {
                if (course.max_students != null) {
                    const { rows: countRows } = await client.query("SELECT COUNT(*) AS count FROM enrollments WHERE course_id = $1", [course.id]);
                    const enrolledCount = Number(countRows[0]?.count ?? 0);
                    if (enrolledCount >= Number(course.max_students)) {
                        await client.query("ROLLBACK");
                        return res.status(409).json({
                            message: "One or more courses in this bundle are full. Maximum number of students reached.",
                        });
                    }
                }
            }
            const { rows: payRows } = await client.query(`INSERT INTO payments (student_id, bundle_id, amount, provider, provider_payment_id, status, metadata)
         VALUES ($1, $2, $3, 'esewa', $4, 'completed', $5)
         RETURNING id`, [
                studentId,
                bundle.id,
                paidAmount,
                transactionId,
                JSON.stringify({ transaction_uuid, ...lookup }),
            ]);
            const enrolledCourseIds = [];
            for (const course of courseRows) {
                const result = await client.query(`INSERT INTO enrollments (student_id, course_id)
           VALUES ($1, $2)
           ON CONFLICT (student_id, course_id) DO NOTHING`, [studentId, course.id]);
                if ((result.rowCount ?? 0) > 0) {
                    enrolledCourseIds.push(course.id);
                    try {
                        const { emitCourseEnrolled } = await import("../utils/emit-enrollment.js");
                        await emitCourseEnrolled(studentId, course.id, String(course.title ?? "Course"));
                    }
                    catch (e) {
                        console.error("Failed to emit course-enrolled for bundle:", e);
                    }
                }
            }
            await client.query("COMMIT");
            res.status(201).json({
                payment: payRows[0],
                enrolledCourses: enrolledCourseIds,
            });
        }
        catch (err) {
            await client.query("ROLLBACK");
            throw err;
        }
        finally {
            client.release();
        }
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
export const listPaymentsByStudent = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const studentId = req.user.specificId;
    if (!studentId)
        return res.status(403).json({ message: "Student profile not found" });
    try {
        const { rows } = await pool.query(`SELECT p.id, p.course_id, p.bundle_id, p.amount, p.provider, p.status, p.created_at, c.title AS course_title
       FROM payments p
       LEFT JOIN courses c ON p.course_id = c.id
       WHERE p.student_id = $1 ORDER BY p.created_at DESC`, [studentId]);
        res.json({ payments: rows });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
/** List payouts for the current instructor (50% of course payments). */
export const listPayoutsByInstructor = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const instructorId = req.user.specificId;
    if (instructorId == null)
        return res.status(403).json({ message: "Instructor profile not found" });
    try {
        const { rows } = await pool.query(`SELECT ip.id, ip.payment_id, ip.amount, ip.created_at,
              c.title AS course_title, p.amount AS payment_amount
       FROM instructor_payouts ip
       JOIN payments p ON ip.payment_id = p.id
       LEFT JOIN courses c ON p.course_id = c.id
       WHERE ip.instructor_id = $1
       ORDER BY ip.created_at DESC`, [instructorId]);
        const totalResult = await pool.query(`SELECT COALESCE(SUM(amount), 0) AS total FROM instructor_payouts WHERE instructor_id = $1`, [instructorId]);
        const totalEarnings = Number(totalResult.rows[0]?.total ?? 0);
        res.json({ payouts: rows, totalEarnings });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
export const listAllPayments = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    if (req.user.role !== "admin")
        return res.status(403).json({ message: "Access denied" });
    try {
        const { rows } = await pool.query(`SELECT p.id, p.student_id, p.course_id, p.amount, p.provider, p.status, p.created_at,
              u.full_name AS student_name, u.email AS student_email, c.title AS course_title
       FROM payments p
       JOIN users u ON (SELECT user_id FROM students WHERE id = p.student_id) = u.id
       LEFT JOIN courses c ON p.course_id = c.id
       ORDER BY p.created_at DESC`);
        res.json({ payments: rows });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
/** List revenue for the current institute (50% of course payments; instructor gets the other 50%). */
export const revenueByInstitute = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const instituteId = req.user.instituteId ?? req.user.specificId;
    if (!instituteId)
        return res.status(403).json({ message: "Institute not found" });
    try {
        const { rows } = await pool.query(`SELECT p.id, p.amount AS payment_amount, (p.amount / 2.0) AS amount,
              p.status, p.created_at, c.title AS course_title,
              u.full_name AS student_name
       FROM payments p
       JOIN courses c ON p.course_id = c.id AND c.institute_id = $1
       JOIN students s ON p.student_id = s.id
       JOIN users u ON s.user_id = u.id
       WHERE p.status = 'completed'
       ORDER BY p.created_at DESC`, [instituteId]);
        const summary = await pool.query(`SELECT COALESCE(SUM(p.amount / 2.0), 0) AS total_earnings
       FROM payments p
       JOIN courses c ON p.course_id = c.id AND c.institute_id = $1
       WHERE p.status = 'completed'`, [instituteId]);
        const totalEarnings = Number(summary.rows[0]?.total_earnings ?? 0);
        res.json({
            payments: rows,
            totalEarnings,
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
//# sourceMappingURL=payment-controller.js.map