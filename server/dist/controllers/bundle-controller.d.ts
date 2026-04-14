import type { Request, Response } from "express";
export declare const listActiveBundlesPublic: (_req: Request, res: Response) => Promise<void>;
export declare const createBundle: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const listBundlesByInstitute: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const updateBundle: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const deleteBundle: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=bundle-controller.d.ts.map