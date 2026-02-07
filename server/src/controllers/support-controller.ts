// import pool from "../config/db.js";
// import type { Request, Response } from "express";
// import type { CreateTicketBody } from "../types/support.js";

// export const createTicket = async (req: Request, res: Response) => {
//   if (!req.user) return res.status(401).json({ message: "Unauthorized" });
//   const { subject, message }: CreateTicketBody = req.body;
//   if (!subject || !message) return res.status(400).json({ message: "subject and message required" });

//   try {
//     const { rows } = await pool.query(
//       `INSERT INTO support_tickets (user_id, user_role, subject, message)
//        VALUES ($1, $2, $3, $4)
//        RETURNING id, subject, message, status, created_at`,
//       [req.user.userId, req.user.role, subject, message]
//     );
//     res.status(201).json({ ticket: rows[0] });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// export const listMyTickets = async (req: Request, res: Response) => {
//   if (!req.user) return res.status(401).json({ message: "Unauthorized" });
//   try {
//     const { rows } = await pool.query(
//       `SELECT id, subject, message, status, admin_reply, replied_at, created_at
//        FROM support_tickets WHERE user_id = $1 ORDER BY created_at DESC`,
//       [req.user.userId]
//     );
//     res.json({ tickets: rows });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// export const listAllTickets = async (req: Request, res: Response) => {
//   if (!req.user) return res.status(401).json({ message: "Unauthorized" });
//   if (req.user.role !== "admin") return res.status(403).json({ message: "Access denied" });

//   try {
//     const { rows } = await pool.query(
//       `SELECT t.id, t.user_id, t.user_role, t.subject, t.message, t.status, t.admin_reply, t.replied_at, t.created_at, u.full_name, u.email
//        FROM support_tickets t
//        JOIN users u ON t.user_id = u.id
//        ORDER BY t.created_at DESC`
//     );
//     res.json({ tickets: rows });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// export const replyTicket = async (req: Request, res: Response) => {
//   if (!req.user) return res.status(401).json({ message: "Unauthorized" });
//   if (req.user.role !== "admin") return res.status(403).json({ message: "Access denied" });
//   const { id } = req.params;
//   const { admin_reply } = req.body;
//   if (!admin_reply) return res.status(400).json({ message: "admin_reply required" });

//   try {
//     const { rowCount, rows } = await pool.query(
//       `UPDATE support_tickets SET admin_reply = $1, replied_at = now(), status = 'closed', updated_at = now()
//        WHERE id = $2 RETURNING id, admin_reply, replied_at`,
//       [admin_reply, id]
//     );
//     if (rowCount === 0) return res.status(404).json({ message: "Ticket not found" });
//     res.json({ ticket: rows[0] });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };
