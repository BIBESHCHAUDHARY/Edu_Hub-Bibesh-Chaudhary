import type { Request, Response } from "express";
export declare const createTicket: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const listMyTickets: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const listAllTickets: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const replyTicket: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=support-controller.d.ts.map