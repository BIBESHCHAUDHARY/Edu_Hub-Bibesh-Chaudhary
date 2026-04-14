import pool from "../config/db.js";
/**
 * Requires the current user to be an institute with an active subscription.
 * Use after requireInstitute or requireInstituteOrInstructor.
 * - Admins bypass the check.
 * - Non-institute roles (e.g. INSTRUCTOR) bypass the check.
 * - INSTITUTE: must have subscription_plan_id set and subscription_ends_at > now().
 */
export async function requireActiveSubscription(req, res, next) {
    if (!req.user) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    if (req.user.role === "admin") {
        return next();
    }
    if (req.user.role !== "INSTITUTE") {
        return next();
    }
    const instituteId = req.user.instituteId ?? req.user.specificId;
    if (!instituteId) {
        return res.status(403).json({
            message: "Institute profile not found",
            code: "NO_INSTITUTE",
        });
    }
    try {
        const { rows } = await pool.query(`SELECT subscription_plan_id, subscription_ends_at
       FROM institutes WHERE id = $1`, [instituteId]);
        if (rows.length === 0) {
            return res.status(403).json({
                message: "Institute not found",
                code: "NO_INSTITUTE",
            });
        }
        const planId = rows[0].subscription_plan_id;
        const endsAt = rows[0].subscription_ends_at
            ? new Date(rows[0].subscription_ends_at)
            : null;
        if (planId == null || endsAt == null) {
            return res.status(403).json({
                message: "No active subscription. Please contact the administrator to assign a plan.",
                code: "NO_SUBSCRIPTION",
            });
        }
        if (endsAt < new Date()) {
            return res.status(403).json({
                message: "Your subscription has expired. Please renew to continue.",
                code: "SUBSCRIPTION_EXPIRED",
                subscription_ends_at: endsAt.toISOString(),
            });
        }
        next();
    }
    catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
}
//# sourceMappingURL=require-active-subscription.js.map