import type { Request, Response } from "express";
export declare const listStudentConversations: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const listInstructorConversations: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getMessages: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=chat-controller.d.ts.map