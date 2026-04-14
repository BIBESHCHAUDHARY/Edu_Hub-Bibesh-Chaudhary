import type { Request, Response } from "express";
export declare const createPlan: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const listPlans: (req: Request, res: Response) => Promise<void>;
export declare const listAllPlansAdmin: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/** Get current institute's subscription status (plan name, expiry). No active subscription required. */
export declare const getMySubscriptionStatus: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/** Initiate Khalti payment for subscription. Purchase order id: sub_planId_instituteId_timestamp */
export declare const initiateKhaltiSubscription: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/** Confirm Khalti subscription payment: verify lookup, then mark paid and activate subscription. */
export declare const confirmKhaltiSubscription: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/** Initiate eSewa payment for subscription. transaction_uuid: sub_planId_instituteId_timestamp */
export declare const initiateEsewaSubscription: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/** Confirm eSewa subscription payment: verify status API, then mark paid and activate subscription. */
export declare const confirmEsewaSubscription: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const assignPlanToInstitute: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const listInstituteSubscriptionsAdmin: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=subscription-controller.d.ts.map