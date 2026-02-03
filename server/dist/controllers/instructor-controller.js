import bcrypt from "bcrypt";
import pool from "../config/db.js";
export const instructorSignup = async (req, res) => {
    const { firstName, lastName, email, password, phoneNumber, instituteId } = req.body;
    if (!firstName ||
        !lastName ||
        !email ||
        !password ||
        !phoneNumber ||
        !instituteId) {
        return res
            .status(400)
            .json({ message: "All fields including instituteId are required" });
    }
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const existingUser = await client.query(`SELECT * FROM users WHERE email = $1`, [email]);
        if (existingUser.rows.length > 0) {
            return res.status(400).json({ message: "Email already registered" });
        }
        const instituteCheck = await client.query(`SELECT id FROM institutes WHERE id = $1`, [instituteId]);
        if (instituteCheck.rows.length === 0) {
            return res
                .status(400)
                .json({ message: "Selected institute does not exist" });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const fullName = `${firstName} ${lastName}`;
        const userRes = await client.query(`INSERT INTO users (full_name, email, password_hash, role) 
       VALUES ($1, $2, $3, 'INSTRUCTOR') RETURNING id, full_name, email`, [fullName, email, hashedPassword]);
        const userId = userRes.rows[0].id;
        await client.query(`INSERT INTO instructors (user_id, institute_id, phone_number, approved) 
       VALUES ($1, $2, $3, false)`, [userId, instituteId, phoneNumber]);
        await client.query("COMMIT");
        res.status(201).json({
            message: "Instructor application submitted successfully",
            user: userRes.rows[0],
            instituteId,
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
export const listInstructor = async (req, res) => {
    const client = await pool.connect();
    const instituteId = req.user?.instituteId;
    try {
        const query = `
      SELECT 
        instr.id AS "instructorId",
        instr.phone_number,
        instr.approved,
        u.id AS "userId",
        u.full_name,
        u.email,
        i.id AS "instituteId",
        i.name AS "instituteName",
        i.phone AS "institutePhone",
        i.address AS "instituteAddress",
        i.is_active AS "instituteIsActive"
      FROM instructors instr
      JOIN users u ON instr.user_id = u.id
      JOIN institutes i ON instr.institute_id = i.id
      ${instituteId ? "WHERE instr.institute_id = $1" : ""}
      ORDER BY instr.created_at DESC
    `;
        const values = instituteId ? [instituteId] : [];
        const { rows } = await client.query(query, values);
        res.json({ instructors: rows });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
    finally {
        client.release();
    }
};
export const toggleInstructorApproval = async (req, res) => {
    const { instructorId } = req.params;
    const { approved } = req.body;
    console.log(instructorId, approved);
    if (approved === undefined) {
        return res.status(400).json({ message: "Approved status is required" });
    }
    try {
        const { rowCount } = await pool.query(`
      UPDATE instructors
      SET approved = $1, updated_at = now()
      WHERE id = $2
      `, [approved, instructorId]);
        if (rowCount === 0) {
            return res.status(404).json({ message: "Instructor not found" });
        }
        res.json({
            message: `Instructor has been ${approved ? "approved" : "disapproved"} successfully`,
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
export const listMyCourses = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const instructorId = req.user.specificId;
    if (!instructorId)
        return res.status(403).json({ message: "Instructor profile not found" });
    try {
        const { rows } = await pool.query(`SELECT c.id, c.title, c.description, c.duration_hours, c.price, c.thumbnail_url, c.is_active, c.created_at,
              i.name AS institute_name
       FROM courses c
       JOIN institutes i ON c.institute_id = i.id
       WHERE c.instructor_id = $1 ORDER BY c.created_at DESC`, [instructorId]);
        res.json({ courses: rows });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
export const instructorAnalytics = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const instructorId = req.user.specificId;
    if (!instructorId)
        return res.status(403).json({ message: "Instructor profile not found" });
    try {
        const enrollments = await pool.query(`SELECT COUNT(*) AS total FROM enrollments e
       JOIN courses c ON e.course_id = c.id WHERE c.instructor_id = $1`, [instructorId]);
        const ratings = await pool.query(`SELECT COALESCE(AVG(r.rating), 0) AS avg_rating, COUNT(*) AS review_count
       FROM reviews r
       JOIN courses c ON r.course_id = c.id WHERE c.instructor_id = $1`, [instructorId]);
        const courses = await pool.query("SELECT COUNT(*) AS count FROM courses WHERE instructor_id = $1", [instructorId]);
        res.json({
            totalEnrollments: Number(enrollments.rows[0]?.total ?? 0),
            averageRating: Number(ratings.rows[0]?.avg_rating ?? 0),
            totalReviews: Number(ratings.rows[0]?.review_count ?? 0),
            totalCourses: Number(courses.rows[0]?.count ?? 0),
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
export const getInstructorProfile = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const instructorId = req.user.specificId;
    if (!instructorId)
        return res.status(403).json({ message: "Instructor profile not found" });
    try {
        const { rows } = await pool.query(`SELECT u.id, u.full_name, u.email, u.phone, u.avatar_url, instr.id AS instructor_id, instr.bio, instr.institute_id, i.name AS institute_name
       FROM users u
       JOIN instructors instr ON instr.user_id = u.id
       JOIN institutes i ON instr.institute_id = i.id
       WHERE instr.id = $1`, [instructorId]);
        if (rows.length === 0)
            return res.status(404).json({ message: "Profile not found" });
        res.json({ instructor: rows[0] });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
export const updateInstructorProfile = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const instructorId = req.user.specificId;
    const { full_name, phone, bio, avatar_url } = req.body;
    if (!instructorId)
        return res.status(403).json({ message: "Instructor profile not found" });
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        await client.query(`UPDATE users SET full_name = COALESCE($1, full_name), phone = COALESCE($2, phone), avatar_url = COALESCE($3, avatar_url), updated_at = now()
       WHERE id = (SELECT user_id FROM instructors WHERE id = $4)`, [full_name, phone, avatar_url, instructorId]);
        await client.query(`UPDATE instructors SET bio = COALESCE($1, bio), updated_at = now() WHERE id = $2`, [bio, instructorId]);
        await client.query("COMMIT");
        res.json({ message: "Profile updated" });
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
//# sourceMappingURL=instructor-controller.js.map