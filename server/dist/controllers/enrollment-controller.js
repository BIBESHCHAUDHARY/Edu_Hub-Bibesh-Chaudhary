import fs from "fs";
import path from "path";
import pool from "../config/db.js";
import { generateCertificate } from "../services/certificate-service.js";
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
        const { rows: courseRows } = await client.query("SELECT id, title, price, max_students FROM courses WHERE id = $1 AND is_active = TRUE", [course_id]);
        if (courseRows.length === 0) {
            await client.query("ROLLBACK");
            return res.status(404).json({ message: "Course not found" });
        }
        const price = Number(courseRows[0].price ?? 0);
        const maxStudents = courseRows[0].max_students != null
            ? Number(courseRows[0].max_students)
            : null;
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
        if (maxStudents != null) {
            const { rows: countRows } = await client.query("SELECT COUNT(*) AS count FROM enrollments WHERE course_id = $1", [course_id]);
            const enrolledCount = Number(countRows[0]?.count ?? 0);
            if (enrolledCount >= maxStudents) {
                await client.query("ROLLBACK");
                return res
                    .status(409)
                    .json({
                    message: "Course is full. Maximum number of students reached.",
                });
            }
        }
        const { rows } = await client.query(`INSERT INTO enrollments (student_id, course_id) VALUES ($1, $2)
       RETURNING id, student_id, course_id, enrolled_at, progress_percent`, [studentId, course_id]);
        await client.query("COMMIT");
        const enrollment = rows[0];
        const courseTitle = String(courseRows[0].title ?? "Course");
        const { emitCourseEnrolled } = await import("../utils/emit-enrollment.js");
        await emitCourseEnrolled(studentId, course_id, courseTitle);
        res.status(201).json({ enrollment });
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
/** Get enrollment progress for a course (progress_percent, completed_at, completed_content_ids). */
export const getCourseProgress = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const studentId = req.user.specificId;
    const courseId = req.params.courseId;
    if (!studentId)
        return res.status(403).json({ message: "Student profile not found" });
    if (!courseId)
        return res.status(400).json({ message: "courseId required" });
    try {
        const { rows: enrollRows } = await pool.query("SELECT id, progress_percent, completed_at FROM enrollments WHERE student_id = $1 AND course_id = $2", [studentId, Number(courseId)]);
        if (enrollRows.length === 0)
            return res.status(404).json({ message: "Not enrolled" });
        const enrollment = enrollRows[0];
        const { rows: completedRows } = await pool.query("SELECT content_id FROM content_progress WHERE enrollment_id = $1", [enrollment.id]);
        const completed_content_ids = completedRows.map((r) => r.content_id);
        res.json({
            enrollment_id: enrollment.id,
            progress_percent: enrollment.progress_percent ?? 0,
            completed_at: enrollment.completed_at,
            completed_content_ids,
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
/** Mark a content item as complete; recalculates enrollment progress. */
export const markContentComplete = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const studentId = req.user.specificId;
    const { enrollmentId, contentId } = req.params;
    if (!studentId)
        return res.status(403).json({ message: "Student profile not found" });
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const { rows: enrollRows } = await client.query("SELECT id, course_id FROM enrollments WHERE id = $1 AND student_id = $2", [enrollmentId, studentId]);
        if (enrollRows.length === 0) {
            await client.query("ROLLBACK");
            return res.status(404).json({ message: "Enrollment not found" });
        }
        const { rows: contentRows } = await client.query("SELECT id FROM course_content WHERE id = $1 AND course_id = $2", [contentId, enrollRows[0].course_id]);
        if (contentRows.length === 0) {
            await client.query("ROLLBACK");
            return res.status(404).json({ message: "Content not found" });
        }
        await client.query("INSERT INTO content_progress (enrollment_id, content_id) VALUES ($1, $2) ON CONFLICT (enrollment_id, content_id) DO NOTHING", [enrollmentId, contentId]);
        const { rows: totalRows } = await client.query("SELECT COUNT(*) AS total FROM course_content WHERE course_id = $1", [enrollRows[0].course_id]);
        const { rows: doneRows } = await client.query("SELECT COUNT(*) AS done FROM content_progress WHERE enrollment_id = $1", [enrollmentId]);
        const total = Number(totalRows[0]?.total ?? 0);
        const done = Number(doneRows[0]?.done ?? 0);
        const progress_percent = total > 0 ? Math.round((done / total) * 100) : 0;
        const completed_at = progress_percent >= 100 ? new Date() : null;
        await client.query("UPDATE enrollments SET progress_percent = $1, completed_at = $2 WHERE id = $3", [progress_percent, completed_at, enrollmentId]);
        if (progress_percent >= 100 && completed_at) {
            const { rows: certRows } = await client.query("SELECT e.certificate_url, c.title AS course_title, i.name AS institute_name FROM enrollments e JOIN courses c ON e.course_id = c.id JOIN institutes i ON c.institute_id = i.id WHERE e.id = $1", [enrollmentId]);
            const existing = certRows[0];
            if (existing && !existing.certificate_url) {
                const { rows: studentRows } = await client.query("SELECT u.full_name FROM students s JOIN users u ON s.user_id = u.id WHERE s.id = $1", [studentId]);
                const studentName = studentRows[0]?.full_name ?? "Student";
                try {
                    const certPath = await generateCertificate(Number(enrollmentId), {
                        courseTitle: existing.course_title ?? "Course",
                        instituteName: existing.institute_name ?? "Institute",
                        studentName,
                        completedAt: completed_at,
                    });
                    await client.query("UPDATE enrollments SET certificate_url = $1 WHERE id = $2", [certPath, enrollmentId]);
                }
                catch (certErr) {
                    console.error("Certificate generation failed:", certErr);
                }
            }
        }
        await client.query("COMMIT");
        res.json({
            progress_percent,
            completed_at,
            completed: progress_percent >= 100,
        });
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
/** List enrollments for a specific course. Allowed for institute (owner), instructor (assigned), or admin. */
export const listEnrollmentsByCourse = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const courseId = req.params.courseId;
    if (!courseId)
        return res.status(400).json({ message: "courseId required" });
    try {
        const { rows: courseRows } = await pool.query("SELECT id, institute_id, instructor_id FROM courses WHERE id = $1", [Number(courseId)]);
        if (courseRows.length === 0)
            return res.status(404).json({ message: "Course not found" });
        const course = courseRows[0];
        const instituteId = Number(course.institute_id);
        const instructorId = course.instructor_id != null ? Number(course.instructor_id) : null;
        let allowed = false;
        if (req.user.role === "admin") {
            allowed = true;
        }
        else if (req.user.role === "INSTITUTE") {
            const { rows: instRows } = await pool.query("SELECT id FROM institutes WHERE user_id = $1", [req.user.userId]);
            if (instRows.length > 0 && instRows[0].id === instituteId)
                allowed = true;
        }
        else if (req.user.role === "INSTRUCTOR") {
            if (req.user.specificId != null && req.user.specificId === instructorId)
                allowed = true;
        }
        if (!allowed)
            return res
                .status(403)
                .json({ message: "Access denied to this course's enrollments" });
        const { rows } = await pool.query(`SELECT e.id, e.student_id, e.course_id, e.enrolled_at, e.progress_percent, e.completed_at,
              u.full_name AS student_name, u.email AS student_email
       FROM enrollments e
       JOIN students s ON e.student_id = s.id
       JOIN users u ON s.user_id = u.id
       WHERE e.course_id = $1
       ORDER BY e.enrolled_at DESC`, [Number(courseId)]);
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
        const { rowCount, rows } = await pool.query(`UPDATE enrollments SET ${updates.join(", ")}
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
/** Download certificate PDF for a completed enrollment (student only). */
export const downloadCertificate = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const studentId = req.user.specificId;
    const { enrollmentId } = req.params;
    if (!studentId)
        return res.status(403).json({ message: "Student profile not found" });
    if (!enrollmentId)
        return res.status(400).json({ message: "enrollmentId required" });
    try {
        const { rows } = await pool.query(`SELECT e.certificate_url, c.title FROM enrollments e
       JOIN courses c ON e.course_id = c.id
       WHERE e.id = $1 AND e.student_id = $2 AND e.certificate_url IS NOT NULL`, [enrollmentId, studentId]);
        if (rows.length === 0)
            return res.status(404).json({ message: "Certificate not found" });
        const { certificate_url, title } = rows[0];
        const uploadsDir = path.join(process.cwd(), "uploads");
        const filePath = path.join(uploadsDir, certificate_url);
        if (!fs.existsSync(filePath))
            return res.status(404).json({ message: "Certificate file not found" });
        const safeName = (title || "certificate").replace(/[^a-zA-Z0-9-_]/g, "_").slice(0, 80) +
            ".pdf";
        res.setHeader("Content-Disposition", `attachment; filename="${safeName}"`);
        res.setHeader("Content-Type", "application/pdf");
        res.sendFile(path.resolve(filePath));
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
/** Generate certificate for a completed enrollment that doesn't have one yet (e.g. legacy completions). */
export const generateCertificateForEnrollment = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const studentId = req.user.specificId;
    const { enrollmentId } = req.params;
    if (!studentId)
        return res.status(403).json({ message: "Student profile not found" });
    if (!enrollmentId)
        return res.status(400).json({ message: "enrollmentId required" });
    try {
        const { rows } = await pool.query(`SELECT e.id, e.certificate_url, e.completed_at, c.title AS course_title, i.name AS institute_name
       FROM enrollments e
       JOIN courses c ON e.course_id = c.id
       JOIN institutes i ON c.institute_id = i.id
       WHERE e.id = $1 AND e.student_id = $2 AND e.completed_at IS NOT NULL`, [enrollmentId, studentId]);
        if (rows.length === 0)
            return res
                .status(404)
                .json({ message: "Enrollment not found or not completed" });
        const row = rows[0];
        if (row.certificate_url)
            return res.status(400).json({ message: "Certificate already exists" });
        const { rows: studentRows } = await pool.query("SELECT u.full_name FROM students s JOIN users u ON s.user_id = u.id WHERE s.id = $1", [studentId]);
        const studentName = studentRows[0]?.full_name ?? "Student";
        const certPath = await generateCertificate(Number(enrollmentId), {
            courseTitle: row.course_title ?? "Course",
            instituteName: row.institute_name ?? "Institute",
            studentName,
            completedAt: row.completed_at,
        });
        await pool.query("UPDATE enrollments SET certificate_url = $1 WHERE id = $2", [certPath, enrollmentId]);
        res.json({ message: "Certificate generated", certificate_url: certPath });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
//# sourceMappingURL=enrollment-controller.js.map