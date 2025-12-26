import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) throw new Error("JWT_SECRET is not defined");

export const signToken = (
  payload: object,
  expiresIn: SignOptions["expiresIn"] = "7d"
) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
};
