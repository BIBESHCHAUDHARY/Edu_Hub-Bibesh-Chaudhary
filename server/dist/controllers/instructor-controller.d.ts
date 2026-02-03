import type { Request, Response } from "express";
export declare const instructorSignup: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const listInstructor: (req: Request, res: Response) => Promise<void>;
export declare const toggleInstructorApproval: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const listMyCourses: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const instructorAnalytics: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getInstructorProfile: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const updateInstructorProfile: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=instructor-controller.d.ts.map