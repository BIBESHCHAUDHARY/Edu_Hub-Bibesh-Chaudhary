import type { Request, Response, NextFunction } from "express";
/**
 * Requires the current user to be an institute with an active subscription.
 * Use after requireInstitute or requireInstituteOrInstructor.
 * - Admins bypass the check.
 * - Non-institute roles (e.g. INSTRUCTOR) bypass the check.
 * - INSTITUTE: must have subscription_plan_id set and subscription_ends_at > now().
 */
export declare function requireActiveSubscription(req: Request, res: Response, next: NextFunction): Promise<void | Response<any, Record<string, any>>>;
//# sourceMappingURL=require-active-subscription.d.ts.map