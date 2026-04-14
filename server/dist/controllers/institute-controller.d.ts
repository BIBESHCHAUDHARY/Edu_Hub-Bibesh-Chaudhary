import type { Request, Response } from "express";
export declare const createInstitute: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/** Public institute registration (from website pricing / Get Started). No admin required; created_by = self. */
export declare const createInstitutePublic: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare function toggleInstituteStatus(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
export declare const listInstitutes: (req: Request, res: Response) => Promise<void>;
export declare const listInstitutesPublic: (_req: Request, res: Response) => Promise<void>;
//# sourceMappingURL=institute-controller.d.ts.map