import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined");
}

interface MyJwtPayload extends JwtPayload {
  userId: string;
  role: string;
  specificId?: number;
  instituteId?: number;
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token provided" });

  try {
    const decoded = jwt.verify(token, JWT_SECRET as string) as unknown as MyJwtPayload;
    if (!decoded.userId || !decoded.role) {
      return res.status(401).json({ message: "Invalid token payload" });
    }
    req.user = {
      userId: decoded.userId,
      role: decoded.role,
      ...(decoded.specificId != null && { specificId: decoded.specificId }),
      ...(decoded.instituteId != null && { instituteId: decoded.instituteId }),
    };
    next();
  } catch (error) {
    console.error(error);
    return res.status(401).json({ message: "Invalid token" });
  }
}

/** Sets `req.user` when a valid Bearer token is present; otherwise continues without auth (for public routes that may behave differently when authenticated). */
export function optionalAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next();
  }
  const token = authHeader.split(" ")[1];
  if (!token) return next();
  try {
    const decoded = jwt.verify(token, JWT_SECRET as string) as unknown as MyJwtPayload;
    if (decoded.userId && decoded.role) {
      req.user = {
        userId: decoded.userId,
        role: decoded.role,
        ...(decoded.specificId != null && { specificId: decoded.specificId }),
        ...(decoded.instituteId != null && { instituteId: decoded.instituteId }),
      };
    }
    next();
  } catch {
    next();
  }
}
