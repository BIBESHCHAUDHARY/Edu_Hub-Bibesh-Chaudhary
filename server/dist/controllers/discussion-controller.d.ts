import type { Request, Response } from "express";
export declare const createPost: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const listPostsByCourse: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const replyToPost: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=discussion-controller.d.ts.map