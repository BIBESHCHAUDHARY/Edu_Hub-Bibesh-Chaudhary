import bcrypt from "bcrypt";
import pool from "../config/db.js";
import { signToken } from "../utils/jwt.js";
import type { Request, Response } from "express";

export const studentSignup = async (req: Request, res: Response) => {
  const { firstName, lastName, email, password, confirmPassword, phoneNumber } =
    req.body;

  if (
    !firstName ||
    !lastName ||
    !email ||
    !password ||
    !confirmPassword ||
    !phoneNumber
  ) {
    return res.status(400).json({ message: "All fields are required" });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({ message: "Passwords do not match" });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Check if email already exists
    const existing = await client.query(
      `SELECT * FROM users WHERE email = $1`,
      [email]
    );
    if (existing.rows.length > 0) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const fullName = `${firstName} ${lastName}`;

    // Insert into users
    const userRes = await client.query(
      `INSERT INTO users (full_name, email, password_hash, role) 
       VALUES ($1, $2, $3, 'STUDENT') RETURNING id, full_name, email`,
      [fullName, email, hashedPassword]
    );

    const userId = userRes.rows[0].id;

    // Insert into students table
    await client.query(`INSERT INTO students (user_id) VALUES ($1)`, [userId]);

    await client.query("COMMIT");

    res.status(201).json({
      message: "Student registered successfully",
      user: userRes.rows[0],
    });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error(err);
    res.status(500).json({ message: "Server error" });
  } finally {
    client.release();
  }
};
