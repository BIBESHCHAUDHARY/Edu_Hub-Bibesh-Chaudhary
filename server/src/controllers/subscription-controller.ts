// import pool from "../config/db.js";
// import type { Request, Response } from "express";
// import type { CreatePlanBody } from "../types/subscription.js";

// export const createPlan = async (req: Request, res: Response) => {
//   if (!req.user) return res.status(401).json({ message: "Unauthorized" });
//   if (req.user.role !== "admin") return res.status(403).json({ message: "Access denied" });

//   const { name, slug, price, duration_days, features }: CreatePlanBody = req.body;
//   if (!name || !slug || price == null || !duration_days) return res.status(400).json({ message: "name, slug, price, duration_days required" });

//   try {
//     const { rows } = await pool.query(
//       `INSERT INTO subscription_plans (name, slug, price, duration_days, features)
//        VALUES ($1, $2, $3, $4, $5)
//        RETURNING id, name, slug, price, duration_days, features, is_active, created_at`,
//       [name, slug, price, duration_days, features ? JSON.stringify(features) : "[]"]
//     );
//     res.status(201).json({ plan: rows[0] });
//   } catch (err: any) {
//     if (err.code === "23505") return res.status(400).json({ message: "Slug already exists" });
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// export const listPlans = async (req: Request, res: Response) => {
//   try {
//     const { rows } = await pool.query(
//       `SELECT id, name, slug, price, duration_days, features, is_active, created_at
//        FROM subscription_plans WHERE is_active = TRUE ORDER BY price ASC`
//     );
//     res.json({ plans: rows });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// export const listAllPlansAdmin = async (req: Request, res: Response) => {
//   if (!req.user) return res.status(401).json({ message: "Unauthorized" });
//   if (req.user.role !== "admin") return res.status(403).json({ message: "Access denied" });

//   try {
//     const { rows } = await pool.query(
//       `SELECT id, name, slug, price, duration_days, features, is_active, created_at
//        FROM subscription_plans ORDER BY price ASC`
//     );
//     res.json({ plans: rows });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// export const assignPlanToInstitute = async (req: Request, res: Response) => {
//   if (!req.user) return res.status(401).json({ message: "Unauthorized" });
//   if (req.user.role !== "admin") return res.status(403).json({ message: "Access denied" });

//   const { instituteId } = req.params;
//   const { plan_id } = req.body;
//   if (!plan_id) return res.status(400).json({ message: "plan_id required" });

//   try {
//     const plan = await pool.query("SELECT duration_days FROM subscription_plans WHERE id = $1 AND is_active = TRUE", [plan_id]);
//     if (plan.rows.length === 0) return res.status(404).json({ message: "Plan not found" });
//     const durationDays = plan.rows[0].duration_days;
//     const endsAt = new Date();
//     endsAt.setDate(endsAt.getDate() + durationDays);
//     await pool.query(
//       `UPDATE institutes SET subscription_plan_id = $1, subscription_ends_at = $2, updated_at = now() WHERE id = $3`,
//       [plan_id, endsAt, instituteId]
//     );
//     res.json({ message: "Plan assigned", subscription_ends_at: endsAt });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };
