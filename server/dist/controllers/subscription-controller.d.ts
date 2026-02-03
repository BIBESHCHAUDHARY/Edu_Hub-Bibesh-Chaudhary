import type { Request, Response } from "express";
export declare const createPlan: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const listPlans: (req: Request, res: Response) => Promise<void>;
export declare const listAllPlansAdmin: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const assignPlanToInstitute: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=subscription-controller.d.ts.map