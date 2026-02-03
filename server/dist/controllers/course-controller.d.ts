import type { Request, Response } from "express";
export declare const discoverCourses: (req: Request, res: Response) => Promise<void>;
export declare const getCourseById: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const createCourse: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const listCourses: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const updateCourse: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const deleteCourse: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const addCourseContent: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/** Add course content with file upload (photo, video, etc.). Expects multipart with optional file. */
export declare const addCourseContentUpload: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const listCourseContent: (req: Request, res: Response) => Promise<void>;
export declare const updateCourseContent: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const deleteCourseContent: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const addCategoryToCourse: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const removeCategoryFromCourse: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=course-controller.d.ts.map