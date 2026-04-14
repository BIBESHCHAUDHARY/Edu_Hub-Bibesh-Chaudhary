import type { Request, Response, NextFunction } from "express";
export declare function requireAuth(req: Request, res: Response, next: NextFunction): Response<any, Record<string, any>> | undefined;
/** Sets `req.user` when a valid Bearer token is present; otherwise continues without auth (for public routes that may behave differently when authenticated). */
export declare function optionalAuth(req: Request, res: Response, next: NextFunction): void;
//# sourceMappingURL=require-auth.d.ts.map