// import pool from "../config/db.js";
// import type { Request, Response } from "express";

// export const createTag = async (req: Request, res: Response) => {
//   if (!req.user) return res.status(401).json({ message: "Unauthorized" });
//   if (req.user.role !== "admin") return res.status(403).json({ message: "Access denied" });

//   const { name } = req.body;
//   if (!name) return res.status(400).json({ message: "name required" });

//   try {
//     const { rows } = await pool.query(
//       `INSERT INTO tags (name) VALUES ($1) ON CONFLICT (name) DO NOTHING RETURNING id, name, created_at`,
//       [name.trim()]
//     );
//     if (rows.length === 0) return res.status(400).json({ message: "Tag already exists" });
//     res.status(201).json({ tag: rows[0] });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// export const listTags = async (_req: Request, res: Response) => {
//   try {
//     const { rows } = await pool.query("SELECT id, name, created_at FROM tags ORDER BY name");
//     res.json({ tags: rows });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// export const deleteTag = async (req: Request, res: Response) => {
//   if (!req.user) return res.status(401).json({ message: "Unauthorized" });
//   if (req.user.role !== "admin") return res.status(403).json({ message: "Access denied" });
//   const { id } = req.params;
//   try {
//     const { rowCount } = await pool.query("DELETE FROM tags WHERE id = $1", [id]);
//     if (rowCount === 0) return res.status(404).json({ message: "Tag not found" });
//     res.json({ message: "Tag deleted" });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// export const addTagToCourse = async (req: Request, res: Response) => {
//   if (!req.user) return res.status(401).json({ message: "Unauthorized" });
//   const { courseId, tagId } = req.params;
//   try {
//     await pool.query(
//       "INSERT INTO course_tags (course_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
//       [courseId, tagId]
//     );
//     res.json({ message: "Tag added to course" });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// export const removeTagFromCourse = async (req: Request, res: Response) => {
//   if (!req.user) return res.status(401).json({ message: "Unauthorized" });
//   const { courseId, tagId } = req.params;
//   try {
//     const { rowCount } = await pool.query(
//       "DELETE FROM course_tags WHERE course_id = $1 AND tag_id = $2",
//       [courseId, tagId]
//     );
//     if (rowCount === 0) return res.status(404).json({ message: "Association not found" });
//     res.json({ message: "Tag removed from course" });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };
