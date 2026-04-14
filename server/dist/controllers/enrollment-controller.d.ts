import type { Request, Response } from "express";
export declare const enroll: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/** Get enrollment progress for a course (progress_percent, completed_at, completed_content_ids). */
export declare const getCourseProgress: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/** Mark a content item as complete; recalculates enrollment progress. */
export declare const markContentComplete: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/** Check if current student is enrolled in a course (for course detail page). */
export declare const checkEnrollment: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const myEnrollments: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const listEnrollmentsByInstitute: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/** List enrollments for a specific course. Allowed for institute (owner), instructor (assigned), or admin. */
export declare const listEnrollmentsByCourse: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const updateProgress: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/** Download certificate PDF for a completed enrollment (student only). */
export declare const downloadCertificate: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/** Generate certificate for a completed enrollment that doesn't have one yet (e.g. legacy completions). */
export declare const generateCertificateForEnrollment: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=enrollment-controller.d.ts.map