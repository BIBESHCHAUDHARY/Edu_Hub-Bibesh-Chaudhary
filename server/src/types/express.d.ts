import { Request } from "express";

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        role: string;
        specificId?: number;
        instituteId?: number;
      };
    }
  }
}
