// import pool from "../config/db.js";
// import type { Request, Response } from "express";
// import type { CreateCategoryBody } from "../types/category.js";

// function slugify(text: string): string {
//   return text
//     .toLowerCase()
//     .replace(/\s+/g, "-")
//     .replace(/[^a-z0-9-]/g, "");
// }

// export const createCategory = async (req: Request, res: Response) => {
//   const { name, institute_id }: CreateCategoryBody = req.body;
//   if (!req.user) return res.status(401).json({ message: "Unauthorized" });
//   if (!name) return res.status(400).json({ message: "Name is required" });

//   const slug = slugify(name);
//   const client = await pool.connect();
//   try {
//     const instituteId = institute_id ?? (req.user.role === "INSTITUTE" ? req.user.instituteId : null);
//     const { rows } = await client.query(
//       `INSERT INTO categories (name, slug, institute_id, created_by)
//        VALUES ($1, $2, $3, $4)
//        RETURNING id, name, slug, institute_id, created_at`,
//       [name, slug, instituteId, req.user.userId]
//     );
//     res.status(201).json({ category: rows[0] });
//   } catch (err: any) {
//     if (err.code === "23505") return res.status(400).json({ message: "Category slug already exists" });
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   } finally {
//     client.release();
//   }
// };

// export const createGlobalCategory = async (req: Request, res: Response) => {
//   const { name }: { name: string } = req.body;
//   if (!req.user) return res.status(401).json({ message: "Unauthorized" });
//   if (!name) return res.status(400).json({ message: "Name is required" });

//   const slug = slugify(name);
//   try {
//     const { rows } = await pool.query(
//       `INSERT INTO categories (name, slug, institute_id, created_by)
//        VALUES ($1, $2, NULL, $3)
//        RETURNING id, name, slug, institute_id, created_at`,
//       [name, slug, req.user.userId]
//     );
//     res.status(201).json({ category: rows[0] });
//   } catch (err: any) {
//     if (err.code === "23505") return res.status(400).json({ message: "Category slug already exists" });
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// export const listCategories = async (req: Request, res: Response) => {
//   const client = await pool.connect();
//   const instituteId = req.query.institute_id as string | undefined;
//   try {
//     const query = instituteId
//       ? `SELECT id, name, slug, institute_id, created_at FROM categories WHERE institute_id = $1 OR institute_id IS NULL ORDER BY name`
//       : `SELECT id, name, slug, institute_id, created_at FROM categories ORDER BY name`;
//     const values = instituteId ? [instituteId] : [];
//     const { rows } = await client.query(query, values);
//     res.json({ categories: rows });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   } finally {
//     client.release();
//   }
// };

// export const listGlobalCategories = async (_req: Request, res: Response) => {
//   const client = await pool.connect();
//   try {
//     const { rows } = await client.query(
//       `SELECT id, name, slug, created_at FROM categories WHERE institute_id IS NULL ORDER BY name`
//     );
//     res.json({ categories: rows });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   } finally {
//     client.release();
//   }
// };

// export const updateCategory = async (req: Request, res: Response) => {
//   const { id } = req.params;
//   const { name } = req.body;
//   if (!req.user) return res.status(401).json({ message: "Unauthorized" });
//   if (!name) return res.status(400).json({ message: "Name is required" });

//   const slug = slugify(name);
//   try {
//     const { rowCount, rows } = await pool.query(
//       `UPDATE categories SET name = $1, slug = $2, updated_at = now() WHERE id = $3 RETURNING id, name, slug`,
//       [name, slug, id]
//     );
//     if (rowCount === 0) return res.status(404).json({ message: "Category not found" });
//     res.json({ category: rows[0] });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// export const deleteCategory = async (req: Request, res: Response) => {
//   const { id } = req.params;
//   if (!req.user) return res.status(401).json({ message: "Unauthorized" });
//   try {
//     const { rowCount } = await pool.query("DELETE FROM categories WHERE id = $1", [id]);
//     if (rowCount === 0) return res.status(404).json({ message: "Category not found" });
//     res.json({ message: "Category deleted" });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };
