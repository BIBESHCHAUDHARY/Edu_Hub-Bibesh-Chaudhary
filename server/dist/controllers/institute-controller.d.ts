import type { Request, Response } from "express";
export declare const createInstitute: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare function toggleInstituteStatus(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
export declare const listInstitutes: (req: Request, res: Response) => Promise<void>;
//# sourceMappingURL=institute-controller.d.ts.map