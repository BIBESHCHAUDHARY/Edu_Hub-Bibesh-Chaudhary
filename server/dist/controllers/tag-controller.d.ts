import type { Request, Response } from "express";
export declare const createTag: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const listTags: (_req: Request, res: Response) => Promise<void>;
export declare const deleteTag: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const addTagToCourse: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const removeTagFromCourse: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=tag-controller.d.ts.map