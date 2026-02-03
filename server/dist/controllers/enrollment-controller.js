import pool from "../config/db.js";
export const enroll = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const studentId = req.user.specificId;
    const { course_id } = req.body;
    if (!studentId || !course_id)
        return res.status(400).json({ message: "course_id required" });
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const { rows: courseRows } = await client.query("SELECT price FROM courses WHERE id = $1 AND is_active = TRUE", [course_id]);
        if (courseRows.length === 0) {
            await client.query("ROLLBACK");
            return res.status(404).json({ message: "Course not found" });
        }
        const price = Number(courseRows[0].price ?? 0);
        if (price > 0) {
            await client.query("ROLLBACK");
            return res.status(400).json({
                message: "Payment required. Please pay via Khalti to enroll.",
            });
        }
        const { rows: existing } = await client.query("SELECT id FROM enrollments WHERE student_id = $1 AND course_id = $2", [studentId, course_id]);
        if (existing.length > 0) {
            await client.query("ROLLBACK");
            return res.status(400).json({ message: "Already enrolled" });
        }
        const { rows } = await client.query(`INSERT INTO enrollments (student_id, course_id) VALUES ($1, $2)
       RETURNING id, student_id, course_id, enrolled_at, progress_percent`, [studentId, course_id]);
        await client.query("COMMIT");
        res.status(201).json({ enrollment: rows[0] });
    }
    catch (err) {
        await client.query("ROLLBACK");
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
    finally {
        client.release();
    }
};
/** Check if current student is enrolled in a course (for course detail page). */
export const checkEnrollment = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const studentId = req.user.specificId;
    const courseId = req.params.courseId;
    if (!studentId)
        return res.status(403).json({ message: "Student profile not found" });
    if (!courseId)
        return res.status(400).json({ message: "courseId required" });
    try {
        const { rows } = await pool.query("SELECT id FROM enrollments WHERE student_id = $1 AND course_id = $2", [studentId, Number(courseId)]);
        res.json({ enrolled: rows.length > 0 });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
export const myEnrollments = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const studentId = req.user.specificId;
    if (!studentId)
        return res.status(403).json({ message: "Student profile not found" });
    try {
        const { rows } = await pool.query(`SELECT e.id, e.course_id, e.enrolled_at, e.progress_percent, e.completed_at, e.certificate_url,
              c.title, c.thumbnail_url, c.duration_hours, i.name AS institute_name
       FROM enrollments e
       JOIN courses c ON e.course_id = c.id
       JOIN institutes i ON c.institute_id = i.id
       WHERE e.student_id = $1 ORDER BY e.enrolled_at DESC`, [studentId]);
        res.json({ enrollments: rows });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
export const listEnrollmentsByInstitute = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const instituteId = req.user.instituteId ?? req.user.specificId;
    if (!instituteId)
        return res.status(403).json({ message: "Institute not found" });
    try {
        const { rows } = await pool.query(`SELECT e.id, e.student_id, e.course_id, e.enrolled_at, e.progress_percent, e.completed_at,
              c.title AS course_title, u.full_name AS student_name, u.email AS student_email
       FROM enrollments e
       JOIN courses c ON e.course_id = c.id AND c.institute_id = $1
       JOIN students s ON e.student_id = s.id
       JOIN users u ON s.user_id = u.id
       ORDER BY e.enrolled_at DESC`, [instituteId]);
        res.json({ enrollments: rows });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
export const updateProgress = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const studentId = req.user.specificId;
    const { enrollment_id } = req.params;
    const { progress_percent, completed_at, certificate_url } = req.body;
    if (!studentId)
        return res.status(403).json({ message: "Student profile not found" });
    try {
        const updates = [];
        const values = [];
        let i = 1;
        if (progress_percent !== undefined) {
            updates.push(`progress_percent = $${i++}`);
            values.push(progress_percent);
        }
        if (completed_at !== undefined) {
            updates.push(`completed_at = $${i++}`);
            values.push(completed_at);
        }
        if (certificate_url !== undefined) {
            updates.push(`certificate_url = $${i++}`);
            values.push(certificate_url);
        }
        if (updates.length === 0)
            return res.status(400).json({ message: "No fields to update" });
        values.push(enrollment_id, studentId);
        const n = values.length;
        const { rowCount, rows } = await pool.query(`UPDATE enrollments SET ${updates.join(", ")}, updated_at = now()
       WHERE id = $${n - 1} AND student_id = $${n} RETURNING *`, values);
        if (rowCount === 0)
            return res.status(404).json({ message: "Enrollment not found" });
        res.json({ enrollment: rows[0] });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
//# sourceMappingURL=enrollment-controller.js.map