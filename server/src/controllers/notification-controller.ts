import pool from "../config/db.js";
import type { Request, Response } from "express";

type ReqUser = { userId?: unknown; role?: string; specificId?: number };

/** Resolve the numeric user_id to use for notification queries (students: from students.user_id; others: from token). */
async function getNotificationUserId(req: Request & { user?: ReqUser }): Promise<number | null> {
  if (!req.user) return null;
  const u = req.user;
  if (u.role === "STUDENT" && u.specificId != null) {
    const { rows } = await pool.query<{ user_id: number }>(
      "SELECT user_id FROM students WHERE id = $1",
      [u.specificId]
    );
    return rows[0]?.user_id ?? null;
  }
  const id = Number(u.userId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export const listMyNotifications = async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });

  try {
    const userId = await getNotificationUserId(req);
    if (userId == null) return res.status(403).json({ message: "User not found" });

    const unreadOnly = req.query.unread === "true";
    const query = unreadOnly
      ? `SELECT id, title, body, type, read_at, created_at FROM notifications WHERE user_id = $1 AND read_at IS NULL ORDER BY created_at DESC`
      : `SELECT id, title, body, type, read_at, created_at FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50`;
    const { rows } = await pool.query(query, [userId]);
    const unreadCount = unreadOnly ? rows.length : (await pool.query("SELECT COUNT(*) AS c FROM notifications WHERE user_id = $1 AND read_at IS NULL", [userId])).rows[0]?.c ?? 0;
    res.json({ notifications: rows, unreadCount: Number(unreadCount) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const markRead = async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const { id } = req.params;
  try {
    const userId = await getNotificationUserId(req);
    if (userId == null) return res.status(403).json({ message: "User not found" });
    const { rowCount } = await pool.query(
      "UPDATE notifications SET read_at = now() WHERE id = $1 AND user_id = $2",
      [id, userId]
    );
    if (rowCount === 0) return res.status(404).json({ message: "Notification not found" });
    res.json({ message: "Marked as read" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const markAllRead = async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  try {
    const userId = await getNotificationUserId(req);
    if (userId == null) return res.status(403).json({ message: "User not found" });
    await pool.query(
      "UPDATE notifications SET read_at = now() WHERE user_id = $1 AND read_at IS NULL",
      [userId]
    );
    res.json({ message: "Marked all as read" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const createNotification = async (userId: number, title: string, body?: string, type = "info") => {
  try {
    await pool.query(
      "INSERT INTO notifications (user_id, title, body, type) VALUES ($1, $2, $3, $4)",
      [userId, title, body ?? null, type]
    );
  } catch (err) {
    console.error(err);
  }
};
