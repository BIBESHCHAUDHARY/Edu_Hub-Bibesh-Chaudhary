import pool from "../config/db.js";
import { canChat } from "../services/chat-access.js";
export const listStudentConversations = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const studentId = req.user.specificId;
    if (studentId == null)
        return res.status(403).json({ message: "Student profile not found" });
    try {
        const { rows } = await pool.query(`SELECT i.id AS instructor_id, u.full_name, u.email
       FROM instructors i
       INNER JOIN users u ON i.user_id = u.id
       WHERE i.id IN (
         SELECT DISTINCT c.instructor_id
         FROM enrollments e
         INNER JOIN courses c ON e.course_id = c.id
         WHERE e.student_id = $1 AND c.instructor_id IS NOT NULL
       )
       ORDER BY u.full_name ASC`, [studentId]);
        res.json({ conversations: rows });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
export const listInstructorConversations = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const instructorId = req.user.specificId;
    if (instructorId == null)
        return res.status(403).json({ message: "Instructor profile not found" });
    try {
        const { rows } = await pool.query(`SELECT s.id AS student_id, u.full_name, u.email
       FROM students s
       INNER JOIN users u ON s.user_id = u.id
       WHERE s.id IN (
         SELECT DISTINCT e.student_id
         FROM enrollments e
         INNER JOIN courses c ON e.course_id = c.id
         WHERE c.instructor_id = $1
       )
       ORDER BY u.full_name ASC`, [instructorId]);
        res.json({ conversations: rows });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
export const getMessages = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const instructorId = Number(req.params.instructorId);
    const studentId = Number(req.params.studentId);
    if (!Number.isFinite(instructorId) || !Number.isFinite(studentId)) {
        return res.status(400).json({ message: "Invalid conversation ids" });
    }
    const allowed = await canChat(studentId, instructorId);
    if (!allowed)
        return res.status(403).json({ message: "No chat with this user" });
    if (req.user.role === "STUDENT") {
        if (req.user.specificId !== studentId)
            return res.status(403).json({ message: "Access denied" });
    }
    else if (req.user.role === "INSTRUCTOR") {
        if (req.user.specificId !== instructorId)
            return res.status(403).json({ message: "Access denied" });
    }
    else {
        return res.status(403).json({ message: "Access denied" });
    }
    try {
        const { rows } = await pool.query(`SELECT id, instructor_id, student_id, sender_user_id, body, created_at
       FROM chat_messages
       WHERE instructor_id = $1 AND student_id = $2
       ORDER BY created_at ASC
       LIMIT 500`, [instructorId, studentId]);
        res.json({ messages: rows });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
//# sourceMappingURL=chat-controller.js.map