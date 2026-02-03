import type { Request, Response } from "express";
export declare const enroll: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/** Check if current student is enrolled in a course (for course detail page). */
export declare const checkEnrollment: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const myEnrollments: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const listEnrollmentsByInstitute: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const updateProgress: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=enrollment-controller.d.ts.map