import pool from "../config/db.js";

/** True if the student is enrolled in at least one course taught by this instructor. */
export async function canChat(
  studentId: number,
  instructorId: number
): Promise<boolean> {
  if (!Number.isFinite(studentId) || !Number.isFinite(instructorId)) {
    return false;
  }
  const { rows } = await pool.query(
    `SELECT 1 FROM enrollments e
     INNER JOIN courses c ON e.course_id = c.id
     WHERE e.student_id = $1 AND c.instructor_id = $2
     LIMIT 1`,
    [studentId, instructorId]
  );
  return rows.length > 0;
}
