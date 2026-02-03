import type { Request, Response } from "express";
export declare const createCategory: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const createGlobalCategory: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const listCategories: (req: Request, res: Response) => Promise<void>;
export declare const listGlobalCategories: (_req: Request, res: Response) => Promise<void>;
export declare const updateCategory: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const deleteCategory: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=category-controller.d.ts.map