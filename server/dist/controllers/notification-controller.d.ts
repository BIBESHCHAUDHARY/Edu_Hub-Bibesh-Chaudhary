import type { Request, Response } from "express";
export declare const listMyNotifications: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const markRead: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const markAllRead: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const createNotification: (userId: number, title: string, body?: string, type?: string) => Promise<void>;
//# sourceMappingURL=notification-controller.d.ts.map