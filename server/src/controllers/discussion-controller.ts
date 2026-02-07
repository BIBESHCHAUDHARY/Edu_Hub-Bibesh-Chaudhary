import pool from "../config/db.js";
import type { Request, Response } from "express";

export const createPost = async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const { courseId } = req.params;
  const { content, parent_id } = req.body;
  if (!content) return res.status(400).json({ message: "content required" });

  try {
    const { rows } = await pool.query(
      `INSERT INTO discussion_posts (course_id, user_id, parent_id, content)
       VALUES ($1, $2, $3, $4)
       RETURNING id, course_id, user_id, parent_id, content, created_at`,
      [courseId, req.user.userId, parent_id ?? null, content]
    );
    res.status(201).json({ post: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const listPostsByCourse = async (req: Request, res: Response) => { //kun course ko sabai discusston nikalney
  const { courseId } = req.params;
  try {
    const { rows } = await pool.query(
      `SELECT p.id, p.course_id, p.user_id, p.parent_id, p.content, p.created_at, u.full_name AS author_name
       FROM discussion_posts p
       JOIN users u ON p.user_id = u.id
       WHERE p.course_id = $1 ORDER BY p.created_at DESC`,
      [courseId]
    );
    res.json({ posts: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// export const replyToPost = async (req: Request, res: Response) => {
//   if (!req.user) return res.status(401).json({ message: "Unauthorized" });
//   const { courseId } = req.params;
//   const { content, parent_id } = req.body;
//   if (!content || !parent_id) return res.status(400).json({ message: "content and parent_id required" });

//   try {
//     const { rows } = await pool.query(
//       `INSERT INTO discussion_posts (course_id, user_id, parent_id, content)
//        VALUES ($1, $2, $3, $4)
//        RETURNING id, course_id, user_id, parent_id, content, created_at`,
//       [courseId, req.user.userId, parent_id, content]
//     );
//     res.status(201).json({ post: rows[0] });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };
