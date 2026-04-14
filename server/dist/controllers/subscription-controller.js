import crypto from "crypto";
import pool from "../config/db.js";
const KHALTI_SECRET = process.env.KHALTI_SECRET_KEY;
const KHALTI_BASE = process.env.KHALTI_BASE_URL || "https://dev.khalti.com/api/v2";
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";
const ESEWA_SECRET = process.env.ESEWA_SECRET_KEY;
const ESEWA_PRODUCT_CODE = process.env.ESEWA_PRODUCT_CODE || "EPAYTEST";
const ESEWA_FORM_URL = process.env.ESEWA_FORM_URL || "https://rc-epay.esewa.com.np/api/epay/main/v2/form";
const ESEWA_STATUS_URL = process.env.ESEWA_STATUS_URL || "https://rc-epay.esewa.com.np/api/epay/transaction/status";
function esewaSignature(totalAmount, transactionUuid, productCode, secret) {
    const message = `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${productCode}`;
    const hmac = crypto.createHmac("sha256", secret);
    hmac.update(message);
    return hmac.digest("base64");
}
export const createPlan = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    if (req.user.role !== "admin")
        return res.status(403).json({ message: "Access denied" });
    const { name, slug, price, duration_days, features } = req.body;
    if (!name || !slug || price == null || !duration_days)
        return res.status(400).json({ message: "name, slug, price, duration_days required" });
    try {
        const { rows } = await pool.query(`INSERT INTO subscription_plans (name, slug, price, duration_days, features)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, slug, price, duration_days, features, is_active, created_at`, [name, slug, price, duration_days, features ? JSON.stringify(features) : "[]"]);
        res.status(201).json({ plan: rows[0] });
    }
    catch (err) {
        if (err.code === "23505")
            return res.status(400).json({ message: "Slug already exists" });
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
export const listPlans = async (req, res) => {
    try {
        const { rows } = await pool.query(`SELECT id, name, slug, price, duration_days, features, is_active, created_at
       FROM subscription_plans WHERE is_active = TRUE ORDER BY price ASC`);
        res.json({ plans: rows });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
export const listAllPlansAdmin = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    if (req.user.role !== "admin")
        return res.status(403).json({ message: "Access denied" });
    try {
        const { rows } = await pool.query(`SELECT id, name, slug, price, duration_days, features, is_active, created_at
       FROM subscription_plans ORDER BY price ASC`);
        res.json({ plans: rows });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
/** Get current institute's subscription status (plan name, expiry). No active subscription required. */
export const getMySubscriptionStatus = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const instituteId = req.user.instituteId ?? req.user.specificId;
    if (!instituteId)
        return res.status(403).json({ message: "Institute not found" });
    try {
        const { rows } = await pool.query(`SELECT i.subscription_plan_id, i.subscription_ends_at,
              sp.name AS plan_name, sp.slug AS plan_slug, sp.price, sp.duration_days
       FROM institutes i
       LEFT JOIN subscription_plans sp ON sp.id = i.subscription_plan_id
       WHERE i.id = $1`, [instituteId]);
        if (rows.length === 0)
            return res.status(404).json({ message: "Institute not found" });
        const r = rows[0];
        const endsAt = r.subscription_ends_at
            ? new Date(r.subscription_ends_at)
            : null;
        const isActive = r.subscription_plan_id != null &&
            endsAt != null &&
            endsAt > new Date();
        res.json({
            subscription_plan_id: r.subscription_plan_id,
            subscription_ends_at: endsAt?.toISOString() ?? null,
            plan_name: r.plan_name ?? null,
            plan_slug: r.plan_slug ?? null,
            price: r.price != null ? Number(r.price) : null,
            duration_days: r.duration_days ?? null,
            is_active: isActive,
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
/** Initiate Khalti payment for subscription. Purchase order id: sub_planId_instituteId_timestamp */
export const initiateKhaltiSubscription = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const instituteId = req.user.instituteId ?? req.user.specificId;
    if (!instituteId)
        return res.status(403).json({ message: "Institute not found" });
    const { plan_id } = req.body;
    if (!plan_id)
        return res.status(400).json({ message: "plan_id required" });
    if (!KHALTI_SECRET)
        return res.status(503).json({ message: "Khalti is not configured" });
    try {
        const { rows: planRows } = await pool.query("SELECT id, name, price, duration_days FROM subscription_plans WHERE id = $1 AND is_active = TRUE", [plan_id]);
        if (planRows.length === 0)
            return res.status(404).json({ message: "Plan not found" });
        const plan = planRows[0];
        const priceNPR = Number(plan.price ?? 0);
        if (priceNPR <= 0)
            return res.status(400).json({ message: "Plan has no price" });
        const amountPaisa = Math.round(priceNPR * 100);
        if (amountPaisa < 1000)
            return res.status(400).json({ message: "Khalti minimum is NPR 10" });
        const purchaseOrderId = `sub_${plan_id}_${instituteId}_${Date.now()}`;
        const returnUrl = `${CLIENT_URL}/dashboard/institute/subscription/return`;
        const initRes = await fetch(`${KHALTI_BASE}/epayment/initiate/`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Key ${KHALTI_SECRET}` },
            body: JSON.stringify({
                return_url: returnUrl,
                website_url: CLIENT_URL,
                amount: amountPaisa,
                purchase_order_id: purchaseOrderId,
                purchase_order_name: `Subscription: ${String(plan.name).slice(0, 200)}`,
            }),
        });
        const data = (await initRes.json());
        if (!initRes.ok)
            return res.status(400).json({ message: data.detail || "Khalti initiation failed" });
        if (!data.payment_url || !data.pidx)
            return res.status(500).json({ message: "Invalid response from Khalti" });
        await pool.query(`INSERT INTO subscription_payments (institute_id, plan_id, amount, provider, provider_payment_id, status, metadata)
       VALUES ($1, $2, $3, 'khalti', $4, 'pending', $5)`, [instituteId, plan_id, priceNPR, data.pidx, JSON.stringify({ purchase_order_id: purchaseOrderId })]);
        res.json({
            payment_url: data.payment_url,
            pidx: data.pidx,
            amount: amountPaisa,
            plan_id: Number(plan_id),
            purchase_order_id: purchaseOrderId,
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
/** Confirm Khalti subscription payment: verify lookup, then mark paid and activate subscription. */
export const confirmKhaltiSubscription = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const instituteId = req.user.instituteId ?? req.user.specificId;
    if (!instituteId)
        return res.status(403).json({ message: "Institute not found" });
    const { pidx, purchase_order_id, amount } = req.body;
    if (!pidx || !purchase_order_id || amount == null)
        return res.status(400).json({ message: "pidx, purchase_order_id, amount required" });
    if (!KHALTI_SECRET)
        return res.status(503).json({ message: "Khalti is not configured" });
    const parts = String(purchase_order_id).split("_");
    if (parts[0] !== "sub" || !parts[1] || !parts[2])
        return res.status(400).json({ message: "Invalid purchase_order_id" });
    const planId = Number(parts[1]);
    const orderInstituteId = Number(parts[2]);
    if (orderInstituteId !== instituteId)
        return res.status(403).json({ message: "Institute mismatch" });
    try {
        const lookupRes = await fetch(`${KHALTI_BASE}/epayment/lookup/`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Key ${KHALTI_SECRET}` },
            body: JSON.stringify({ pidx }),
        });
        const lookup = (await lookupRes.json());
        if (!lookupRes.ok)
            return res.status(400).json({ message: lookup.detail || "Khalti lookup failed" });
        if (lookup.status !== "Completed")
            return res.status(400).json({ message: "Payment not completed" });
        const paidPaisa = Number(lookup.total_amount);
        const expectedPaisa = Number(amount);
        if (paidPaisa !== expectedPaisa)
            return res.status(400).json({ message: "Amount mismatch" });
        const amountNPR = paidPaisa / 100;
        const client = await pool.connect();
        try {
            await client.query("BEGIN");
            const { rows: planRows } = await client.query("SELECT duration_days FROM subscription_plans WHERE id = $1 AND is_active = TRUE", [planId]);
            if (planRows.length === 0) {
                await client.query("ROLLBACK");
                return res.status(404).json({ message: "Plan not found" });
            }
            const durationDays = planRows[0].duration_days;
            await client.query(`UPDATE subscription_payments SET status = 'completed', provider_payment_id = $1, metadata = metadata || $2::jsonb
         WHERE institute_id = $3 AND plan_id = $4 AND provider = 'khalti' AND provider_payment_id = $5 AND status = 'pending'`, [lookup.transaction_id || pidx, JSON.stringify(lookup), instituteId, planId, pidx]);
            const endsAt = new Date();
            endsAt.setDate(endsAt.getDate() + durationDays);
            await client.query(`UPDATE institutes SET subscription_plan_id = $1, subscription_ends_at = $2, updated_at = now() WHERE id = $3`, [planId, endsAt, instituteId]);
            await client.query("COMMIT");
            res.json({ message: "Subscription activated", subscription_ends_at: endsAt.toISOString() });
        }
        catch (e) {
            await client.query("ROLLBACK");
            throw e;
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
/** Initiate eSewa payment for subscription. transaction_uuid: sub_planId_instituteId_timestamp */
export const initiateEsewaSubscription = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const instituteId = req.user.instituteId ?? req.user.specificId;
    if (!instituteId)
        return res.status(403).json({ message: "Institute not found" });
    const { plan_id } = req.body;
    if (!plan_id)
        return res.status(400).json({ message: "plan_id required" });
    if (!ESEWA_SECRET)
        return res.status(503).json({ message: "eSewa is not configured" });
    try {
        const { rows: planRows } = await pool.query("SELECT id, name, price, duration_days FROM subscription_plans WHERE id = $1 AND is_active = TRUE", [plan_id]);
        if (planRows.length === 0)
            return res.status(404).json({ message: "Plan not found" });
        const plan = planRows[0];
        const priceNPR = Number(plan.price ?? 0);
        if (priceNPR <= 0)
            return res.status(400).json({ message: "Plan has no price" });
        const transactionUuid = `sub_${plan_id}_${instituteId}_${Date.now()}`;
        const totalAmount = String(Number(priceNPR.toFixed(2)));
        const successUrl = `${CLIENT_URL}/dashboard/institute/subscription/return`;
        const failureUrl = `${CLIENT_URL}/dashboard/institute/subscription/return?failed=1`;
        const signature = esewaSignature(totalAmount, transactionUuid, ESEWA_PRODUCT_CODE, ESEWA_SECRET);
        await pool.query(`INSERT INTO subscription_payments (institute_id, plan_id, amount, provider, provider_payment_id, status, metadata)
       VALUES ($1, $2, $3, 'esewa', $4, 'pending', $5)`, [instituteId, plan_id, priceNPR, transactionUuid, JSON.stringify({ transaction_uuid: transactionUuid })]);
        res.json({
            esewa_form_url: ESEWA_FORM_URL,
            plan_id: Number(plan_id),
            form_data: {
                amount: totalAmount,
                tax_amount: "0",
                total_amount: totalAmount,
                transaction_uuid: transactionUuid,
                product_code: ESEWA_PRODUCT_CODE,
                product_service_charge: "0",
                product_delivery_charge: "0",
                success_url: successUrl,
                failure_url: failureUrl,
                signed_field_names: "total_amount,transaction_uuid,product_code",
                signature,
            },
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
/** Confirm eSewa subscription payment: verify status API, then mark paid and activate subscription. */
export const confirmEsewaSubscription = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const instituteId = req.user.instituteId ?? req.user.specificId;
    if (!instituteId)
        return res.status(403).json({ message: "Institute not found" });
    const { transaction_uuid, total_amount } = req.body;
    if (!transaction_uuid || total_amount == null)
        return res.status(400).json({ message: "transaction_uuid, total_amount required" });
    if (!ESEWA_SECRET)
        return res.status(503).json({ message: "eSewa is not configured" });
    const parts = String(transaction_uuid).split("_");
    if (parts[0] !== "sub" || !parts[1] || !parts[2])
        return res.status(400).json({ message: "Invalid transaction_uuid" });
    const planId = Number(parts[1]);
    const orderInstituteId = Number(parts[2]);
    if (orderInstituteId !== instituteId)
        return res.status(403).json({ message: "Institute mismatch" });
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
                return res.status(502).json({ message: "Could not verify payment with eSewa." });
            }
        }
        else {
            console.error("eSewa status fetch failed:", fetchErr);
            return res.status(502).json({ message: "Could not verify payment with eSewa." });
        }
    }
    if (!statusRes.ok)
        return res.status(400).json({ message: lookup.error_message || "eSewa status check failed" });
    const lookupStatus = String(lookup.status || "").toUpperCase();
    if (lookupStatus !== "COMPLETE")
        return res.status(400).json({ message: "Payment not completed" });
    const paidAmount = Number(lookup.totalAmount ?? lookup.total_amount ?? 0);
    const expectedAmount = Number(total_amount);
    if (paidAmount !== expectedAmount)
        return res.status(400).json({ message: "Amount mismatch" });
    try {
        const client = await pool.connect();
        try {
            await client.query("BEGIN");
            const { rows: planRows } = await client.query("SELECT duration_days FROM subscription_plans WHERE id = $1 AND is_active = TRUE", [planId]);
            if (planRows.length === 0) {
                await client.query("ROLLBACK");
                return res.status(404).json({ message: "Plan not found" });
            }
            const durationDays = planRows[0].duration_days;
            await client.query(`UPDATE subscription_payments SET status = 'completed', provider_payment_id = $1, metadata = metadata || $2::jsonb
         WHERE institute_id = $3 AND plan_id = $4 AND provider = 'esewa' AND provider_payment_id = $5 AND status = 'pending'`, [lookup.refId ?? lookup.ref_id ?? transaction_uuid, JSON.stringify(lookup), instituteId, planId, transaction_uuid]);
            const endsAt = new Date();
            endsAt.setDate(endsAt.getDate() + durationDays);
            await client.query(`UPDATE institutes SET subscription_plan_id = $1, subscription_ends_at = $2, updated_at = now() WHERE id = $3`, [planId, endsAt, instituteId]);
            await client.query("COMMIT");
            res.json({ message: "Subscription activated", subscription_ends_at: endsAt.toISOString() });
        }
        catch (e) {
            await client.query("ROLLBACK");
            throw e;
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
export const assignPlanToInstitute = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    if (req.user.role !== "admin")
        return res.status(403).json({ message: "Access denied" });
    const { instituteId } = req.params;
    const { plan_id } = req.body;
    if (!plan_id)
        return res.status(400).json({ message: "plan_id required" });
    try {
        const plan = await pool.query("SELECT duration_days FROM subscription_plans WHERE id = $1 AND is_active = TRUE", [plan_id]);
        if (plan.rows.length === 0)
            return res.status(404).json({ message: "Plan not found" });
        const durationDays = plan.rows[0].duration_days;
        const endsAt = new Date();
        endsAt.setDate(endsAt.getDate() + durationDays);
        await pool.query(`UPDATE institutes SET subscription_plan_id = $1, subscription_ends_at = $2, updated_at = now() WHERE id = $3`, [plan_id, endsAt, instituteId]);
        res.json({ message: "Plan assigned", subscription_ends_at: endsAt });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
export const listInstituteSubscriptionsAdmin = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    if (req.user.role !== "admin")
        return res.status(403).json({ message: "Access denied" });
    try {
        const { rows } = await pool.query(`SELECT i.id,
              i.name,
              i.is_active,
              i.subscription_plan_id,
              i.subscription_ends_at,
              sp.name AS plan_name,
              sp.slug AS plan_slug,
              sp.price AS plan_price,
              sp.duration_days
       FROM institutes i
       LEFT JOIN subscription_plans sp ON sp.id = i.subscription_plan_id
       ORDER BY i.created_at DESC`);
        const now = new Date();
        const data = rows.map((r) => {
            const endsAt = r.subscription_ends_at
                ? new Date(r.subscription_ends_at)
                : null;
            const isActive = r.subscription_plan_id != null &&
                endsAt != null &&
                endsAt > now &&
                r.is_active;
            return {
                institute_id: r.id,
                institute_name: r.name,
                institute_is_active: r.is_active,
                subscription_plan_id: r.subscription_plan_id,
                subscription_ends_at: endsAt?.toISOString() ?? null,
                plan_name: r.plan_name,
                plan_slug: r.plan_slug,
                plan_price: r.plan_price != null ? Number(r.plan_price) : null,
                duration_days: r.duration_days,
                subscription_is_active: isActive,
            };
        });
        res.json({ subscriptions: data });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
//# sourceMappingURL=subscription-controller.js.map