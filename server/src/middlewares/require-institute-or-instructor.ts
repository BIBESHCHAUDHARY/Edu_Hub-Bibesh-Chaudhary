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

export function requireInstituteOrInstructor(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    const decoded = jwt.verify(
      token,
      JWT_SECRET as string
    ) as unknown as MyJwtPayload;

    if (!decoded.userId || !decoded.role) {
      return res.status(401).json({ message: "Invalid token payload" });
    }

    if (decoded.role !== "INSTITUTE" && decoded.role !== "INSTRUCTOR" && decoded.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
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