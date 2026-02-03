// import bcrypt from "bcrypt";
// import jwt from "jsonwebtoken";
// import pool from "../config/db.js";
// import type { Request, Response } from "express";
// export async function login(req: Request, res: Response) {
//   const { email, password } = req.body;
//   const client = await pool.connect();
//   try {
//     const { rows } = await client.query(
//       `SELECT * FROM users WHERE email = $1`,
//       [email]
//     );
//     if (rows.length === 0) {
//       return res.status(401).json({ message: "Invalid credentials" });
//     }
//     const user = rows[0];
//     const isMatch = await bcrypt.compare(password, user.password_hash);
//     if (!isMatch) {
//       return res.status(401).json({ message: "Invalid credentials" });
//     }
//     let specificId: number | null = null;
//     let extraData: any = {};
//     if (user.role === "INSTRUCTOR") {
//       const instRes = await client.query(
//         `SELECT id AS instructor_id, institute_id, approved FROM instructors WHERE user_id = $1`,
//         [user.id]
//       );
//       if (instRes.rows.length === 0) {
//         return res
//           .status(403)
//           .json({ message: "Instructor profile not found" });
//       }
//       const instructor = instRes.rows[0];
//       specificId = instructor.instructor_id;
//       extraData = {
//         instituteId: instructor.institute_id,
//         approved: instructor.approved,
//       };
//     } else if (user.role === "STUDENT") {
//       const studRes = await client.query(
//         `SELECT id AS student_id FROM students WHERE user_id = $1`,
//         [user.id]
//       );
//       if (studRes.rows.length === 0) {
//         return res.status(403).json({ message: "Student profile not found" });
//       }
//       specificId = studRes.rows[0].student_id;
//     } else if (user.role === "INSTITUTE") {
//       const instRes = await client.query(
//         `SELECT id AS institute_id FROM institutes WHERE user_id = $1`,
//         [user.id]
//       );
//       if (instRes.rows.length === 0) {
//         return res.status(403).json({ message: "Institute profile not found" });
//       }
//       specificId = instRes.rows[0].institute_id;
//     }
//     const tokenPayload = {
//       userId: user.id,
//       role: user.role,
//       specificId,
//       ...extraData,
//     };
//     const token = jwt.sign(
//       tokenPayload,
//       process.env.JWT_SECRET || "supersecret",
//       { expiresIn: "1d" }
//     );
//     res.json({
//       token,
//       user: {
//         id: user.id,
//         specificId,
//         fullName: user.full_name,
//         email: user.email,
//         role: user.role,
//         ...extraData,
//       },
//     });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   } finally {
//     client.release();
//   }
// }
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";
export async function login(req, res) {
    const { email, password } = req.body;
    const client = await pool.connect();
    try {
        const { rows } = await client.query(`SELECT * FROM users WHERE email = $1`, [email]);
        if (rows.length === 0) {
            return res.status(401).json({ message: "Invalid credentials" });
        }
        const user = rows[0];
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }
        let specificId = null;
        let extraData = {};
        if (user.role === "INSTRUCTOR") {
            const instRes = await client.query(`SELECT id AS instructor_id, institute_id, approved FROM instructors WHERE user_id = $1`, [user.id]);
            if (instRes.rows.length === 0) {
                return res
                    .status(403)
                    .json({ message: "Instructor profile not found" });
            }
            const instructor = instRes.rows[0];
            specificId = instructor.instructor_id;
            console.log(instructor);
            if (!instructor.approved) {
                return res
                    .status(403)
                    .json({ message: "Please request for admin approval" });
            }
            extraData = {
                instituteId: instructor.institute_id,
                approved: instructor.approved,
            };
        }
        else if (user.role === "STUDENT") {
            const studRes = await client.query(`SELECT id AS student_id FROM students WHERE user_id = $1`, [user.id]);
            if (studRes.rows.length === 0) {
                return res.status(403).json({ message: "Student profile not found" });
            }
            specificId = studRes.rows[0].student_id;
        }
        else if (user.role === "INSTITUTE") {
            const instRes = await client.query(`SELECT id AS institute_id FROM institutes WHERE user_id = $1`, [user.id]);
            if (instRes.rows.length === 0) {
                return res.status(403).json({ message: "Institute profile not found" });
            }
            specificId = instRes.rows[0].institute_id;
            extraData = { instituteId: specificId };
        }
        else if (user.role === "ADMIN") {
            extraData = {};
        }
        const normalizedRole = user.role === "ADMIN" ? "admin" : user.role;
        const tokenPayload = {
            userId: user.id,
            role: normalizedRole,
            specificId,
            ...extraData,
        };
        const token = jwt.sign(tokenPayload, process.env.JWT_SECRET || "supersecret", { expiresIn: "1d" });
        res.json({
            token,
            user: {
                id: user.id,
                specificId,
                fullName: user.full_name,
                email: user.email,
                role: normalizedRole,
                ...extraData,
            },
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
    finally {
        client.release();
    }
}
//# sourceMappingURL=auth-controller.js.map