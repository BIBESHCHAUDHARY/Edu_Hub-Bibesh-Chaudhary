import pool from "../config/db.js";
async function canAccessCourseDiscussion(opts) {
    const { courseId, user } = opts;
    const { rows: courseRows } = await pool.query("SELECT id, institute_id, instructor_id FROM courses WHERE id = $1", [courseId]);
    if (courseRows.length === 0)
        return { ok: false, status: 404, message: "Course not found" };
    const course = courseRows[0];
    if (user.role === "admin")
        return { ok: true };
    if (user.role === "INSTRUCTOR") {
        if (user.specificId == null)
            return {
                ok: false,
                status: 403,
                message: "Instructor profile not found",
            };
        if (course.instructor_id == null ||
            Number(course.instructor_id) !== Number(user.specificId))
            return { ok: false, status: 403, message: "Access denied" };
        return { ok: true };
    }
    if (user.role === "INSTITUTE") {
        const instituteIdRaw = user.instituteId ?? user.specificId;
        if (instituteIdRaw == null)
            return { ok: false, status: 403, message: "Institute profile not found" };
        const instituteId = Number(instituteIdRaw);
        if (Number(course.institute_id) !== instituteId)
            return { ok: false, status: 403, message: "Access denied" };
        return { ok: true };
    }
    if (user.role === "STUDENT") {
        if (user.specificId == null)
            return { ok: false, status: 403, message: "Student profile not found" };
        const { rows: enr } = await pool.query("SELECT 1 FROM enrollments WHERE student_id = $1 AND course_id = $2", [user.specificId, courseId]);
        if (enr.length === 0)
            return {
                ok: false,
                status: 403,
                message: "You must be enrolled to view discussions",
            };
        return { ok: true };
    }
    return { ok: false, status: 403, message: "Access denied" };
}
export const createPost = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const { courseId } = req.params;
    const { content, parent_id } = req.body;
    if (!content)
        return res.status(400).json({ message: "content required" });
    const courseIdNum = Number(courseId);
    if (!Number.isFinite(courseIdNum))
        return res.status(400).json({ message: "Invalid courseId" });
    // Q&A: students ask questions (top-level posts).
    if (req.user.role !== "STUDENT")
        return res.status(403).json({ message: "Only students can ask questions" });
    if (parent_id != null)
        return res
            .status(400)
            .json({ message: "parent_id is not allowed for questions" });
    const access = await canAccessCourseDiscussion({
        courseId: courseIdNum,
        user: req.user,
    });
    if (!access.ok)
        return res.status(access.status).json({ message: access.message });
    try {
        const { rows } = await pool.query(`INSERT INTO discussion_posts (course_id, user_id, parent_id, content)
       VALUES ($1, $2, $3, $4)
       RETURNING id, course_id, user_id, parent_id, content, created_at`, [courseIdNum, req.user.userId, null, content]);
        res.status(201).json({ post: rows[0] });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
export const listPostsByCourse = async (req, res) => {
    const { courseId } = req.params;
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const courseIdNum = Number(courseId);
    if (!Number.isFinite(courseIdNum))
        return res.status(400).json({ message: "Invalid courseId" });
    try {
        const access = await canAccessCourseDiscussion({
            courseId: courseIdNum,
            user: req.user,
        });
        if (!access.ok)
            return res.status(access.status).json({ message: access.message });
        const { rows } = await pool.query(`SELECT p.id, p.course_id, p.user_id, p.parent_id, p.content, p.created_at,
              u.full_name AS author_name, u.role AS author_role
       FROM discussion_posts p
       JOIN users u ON p.user_id = u.id
       WHERE p.course_id = $1
       ORDER BY p.created_at ASC`, [courseIdNum]);
        res.json({ posts: rows });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
export const replyToPost = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const { courseId } = req.params;
    const { content, parent_id } = req.body;
    if (!content || !parent_id)
        return res
            .status(400)
            .json({ message: "content and parent_id required" });
    const courseIdNum = Number(courseId);
    if (!Number.isFinite(courseIdNum))
        return res.status(400).json({ message: "Invalid courseId" });
    // Q&A: instructors answer student questions
    if (req.user.role !== "INSTRUCTOR" && req.user.role !== "admin")
        return res.status(403).json({ message: "Only instructors can answer" });
    try {
        const access = await canAccessCourseDiscussion({
            courseId: courseIdNum,
            user: req.user,
        });
        if (!access.ok)
            return res.status(access.status).json({ message: access.message });
        const { rows: parentRows } = await pool.query("SELECT id, parent_id FROM discussion_posts WHERE id = $1 AND course_id = $2", [parent_id, courseIdNum]);
        if (parentRows.length === 0)
            return res.status(404).json({ message: "Post not found" });
        if (parentRows[0]?.parent_id != null)
            return res.status(400).json({ message: "Replies must target a question" });
        const { rows } = await pool.query(`INSERT INTO discussion_posts (course_id, user_id, parent_id, content)
       VALUES ($1, $2, $3, $4)
       RETURNING id, course_id, user_id, parent_id, content, created_at`, [courseIdNum, req.user.userId, parent_id, content]);
        res.status(201).json({ post: rows[0] });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
//# sourceMappingURL=discussion-controller.js.map