import type { Request, Response } from "express";
export declare const createReview: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const listReviewsByCourse: (req: Request, res: Response) => Promise<void>;
export declare const myReviewForCourse: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=review-controller.d.ts.map