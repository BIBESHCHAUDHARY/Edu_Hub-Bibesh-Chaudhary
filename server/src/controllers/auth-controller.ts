import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";
import type { Request, Response } from "express";

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;
  const client = await pool.connect();

  try {
    const { rows } = await client.query(
      `SELECT * FROM users WHERE email = $1`,
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const user = rows[0];

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    if (user.role === "INSTRUCTOR") {
      const instRes = await client.query(
        `SELECT approved, institute_id FROM instructors WHERE user_id = $1`,
        [user.id]
      );

      if (instRes.rows.length === 0) {
        return res
          .status(403)
          .json({ message: "Instructor profile not found" });
      }

      const instructor = instRes.rows[0];
      // if (!instructor.approved) {
      //   return res.status(403).json({ message: "Instructor not approved yet" });
      // }

      // Include institute_id in JWT
      const token = jwt.sign(
        {
          userId: user.id,
          role: user.role,
          instituteId: instructor.institute_id,
        },
        process.env.JWT_SECRET || "supersecret",
        { expiresIn: "1d" }
      );

      return res.json({
        token,
        user: {
          id: user.id,
          fullName: user.full_name,
          email: user.email,
          role: user.role,
          instituteId: instructor.institute_id,
        },
      });
    }

    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET || "supersecret",
      { expiresIn: "1d" }
    );

    res.json({
      token,
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  } finally {
    client.release();
  }
}
