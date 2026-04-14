import pool from "../config/db.js";
export const createReview = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const studentId = req.user.specificId;
    const { course_id, rating, comment } = req.body;
    if (!studentId || !course_id || rating == null)
        return res.status(400).json({ message: "course_id and rating required" });
    if (rating < 1 || rating > 5)
        return res.status(400).json({ message: "rating must be 1-5" });
    try {
        const { rows: enrollmentRows } = await pool.query("SELECT id FROM enrollments WHERE student_id = $1 AND course_id = $2", [studentId, course_id]);
        if (enrollmentRows.length === 0) {
            return res.status(403).json({ message: "Only enrolled students can review this course" });
        }
        const { rows } = await pool.query(`INSERT INTO reviews (student_id, course_id, rating, comment)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (student_id, course_id) DO UPDATE SET rating = $3, comment = $4, updated_at = now()
       RETURNING id, student_id, course_id, rating, comment, created_at`, [studentId, course_id, rating, comment ?? null]);
        res.status(201).json({ review: rows[0] });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
export const listReviewsByCourse = async (req, res) => {
    const { courseId } = req.params;
    try {
        const { rows } = await pool.query(`SELECT r.id, r.rating, r.comment, r.created_at, u.full_name AS student_name
       FROM reviews r
       JOIN students s ON r.student_id = s.id
       JOIN users u ON s.user_id = u.id
       WHERE r.course_id = $1 ORDER BY r.created_at DESC`, [courseId]);
        const avg = await pool.query(`SELECT COALESCE(AVG(rating), 0) AS avg_rating, COUNT(*) AS count FROM reviews WHERE course_id = $1`, [courseId]);
        res.json({ reviews: rows, averageRating: avg.rows[0]?.avg_rating, totalReviews: avg.rows[0]?.count ?? 0 });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
export const myReviewForCourse = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const studentId = req.user.specificId;
    const { courseId } = req.params;
    if (!studentId)
        return res.status(403).json({ message: "Student profile not found" });
    try {
        const { rows } = await pool.query("SELECT id, rating, comment, created_at FROM reviews WHERE student_id = $1 AND course_id = $2", [studentId, courseId]);
        res.json({ review: rows[0] ?? null });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
//# sourceMappingURL=review-controller.js.map