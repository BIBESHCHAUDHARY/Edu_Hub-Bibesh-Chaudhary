import bcrypt from "bcrypt";
import pool from "../config/db.js";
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

    const existing = await client.query(
      `SELECT * FROM users WHERE email = $1`, // user email check garxa valid xa ke xaena
      [email]
    );
    if (existing.rows.length > 0) { // user email already registered xa bhaney error return garxa
      return res.status(400).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const fullName = `${firstName} ${lastName}`;

    const userRes = await client.query( // user create query
      `INSERT INTO users (full_name, email, password_hash, role) 
       VALUES ($1, $2, $3, 'STUDENT') RETURNING id, full_name, email`,
      [fullName, email, hashedPassword]
    );

    const userId = userRes.rows[0].id; // new user ko id

    await client.query(`INSERT INTO students (user_id) VALUES ($1)`, [userId]); // student table ma student table banayo profile 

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
// student profile get garxa fetch garxa
export const getProfile = async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const studentId = req.user.specificId;
  if (!studentId) return res.status(403).json({ message: "Student profile not found" });

  try {
    const { rows } = await pool.query(
      `SELECT u.id, u.full_name, u.email, u.phone, u.avatar_url, s.id AS student_id, s.created_at
       FROM users u
       JOIN students s ON s.user_id = u.id
       WHERE s.id = $1`, //users rw students join garara data nikalyo 
      [studentId]
    );
    if (rows.length === 0) return res.status(404).json({ message: "Profile not found" });
    res.json({ user: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const studentId = req.user.specificId;
  const { full_name, phone, avatar_url } = req.body;
  if (!studentId) return res.status(403).json({ message: "Student profile not found" });

  try {
    const { rows } = await pool.query(
      `UPDATE users SET full_name = COALESCE($1, full_name), phone = COALESCE($2, phone), avatar_url = COALESCE($3, avatar_url), updated_at = now()
       WHERE id = (SELECT user_id FROM students WHERE id = $4)
       RETURNING id, full_name, email, phone, avatar_url`,
      [full_name, phone, avatar_url, studentId]
    );
    if (rows.length === 0) return res.status(404).json({ message: "Profile not found" });
    res.json({ user: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// export const changePassword = async (req: Request, res: Response) => {
//   if (!req.user) return res.status(401).json({ message: "Unauthorized" });
//   const { current_password, new_password } = req.body;
//   if (!current_password || !new_password) return res.status(400).json({ message: "current_password and new_password required" });

//   const client = await pool.connect();
//   try {
//     const { rows } = await client.query(
//       "SELECT password_hash FROM users WHERE id = $1",
//       [req.user.userId]
//     );
//     if (rows.length === 0) return res.status(404).json({ message: "User not found" });
//     const match = await bcrypt.compare(current_password, rows[0].password_hash);
//     if (!match) return res.status(401).json({ message: "Current password incorrect" });
//     const hash = await bcrypt.hash(new_password, 10);
//     await client.query("UPDATE users SET password_hash = $1, updated_at = now() WHERE id = $2", [hash, req.user.userId]);
//     res.json({ message: "Password updated" });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   } finally {
//     client.release();
//   }
// };
