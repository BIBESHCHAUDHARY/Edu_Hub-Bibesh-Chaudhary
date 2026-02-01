import pool from "../config/db.js";
export const createCourse = async (req, res) => {
    const { title, description, duration_hours, price, max_students, } = req.body;
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const instituteUserId = req.user.userId;
    if (!title) {
        return res.status(400).json({ message: "Course title is required" });
    }
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        // Get institute ID from user ID
        const { rows: instituteRows } = await client.query("SELECT id FROM institutes WHERE user_id = $1 AND is_active = TRUE", [instituteUserId]);
        if (instituteRows.length === 0) {
            return res
                .status(403)
                .json({ message: "Institute not found or inactive" });
        }
        const instituteId = instituteRows[0].id;
        const { rows: courseRows } = await client.query(`INSERT INTO courses (institute_id, title, description, duration_hours, price, max_students)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, institute_id, title, description, duration_hours, price, max_students, is_active, created_at, updated_at`, [instituteId, title, description, duration_hours, price, max_students]);
        await client.query("COMMIT");
        res.status(201).json({
            message: "Course created successfully",
            course: courseRows[0],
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
export const listCourses = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const instituteUserId = req.user.userId;
    const client = await pool.connect();
    try {
        // Get institute ID from user ID
        const { rows: instituteRows } = await client.query("SELECT id FROM institutes WHERE user_id = $1 AND is_active = TRUE", [instituteUserId]);
        if (instituteRows.length === 0) {
            return res
                .status(403)
                .json({ message: "Institute not found or inactive" });
        }
        const instituteId = instituteRows[0].id;
        const { rows: courseRows } = await client.query(`SELECT id, institute_id, title, description, duration_hours, price, max_students, is_active, created_at, updated_at
       FROM courses
       WHERE institute_id = $1
       ORDER BY created_at DESC`, [instituteId]);
        res.json({ courses: courseRows });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
    finally {
        client.release();
    }
};
export const updateCourse = async (req, res) => {
    const { courseId } = req.params;
    const updates = req.body;
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const instituteUserId = req.user.userId;
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        // Verify the course belongs to the institute
        const { rows: courseRows } = await client.query(`SELECT c.*, i.user_id as institute_user_id
       FROM courses c
       JOIN institutes i ON c.institute_id = i.id
       WHERE c.id = $1`, [courseId]);
        if (courseRows.length === 0) {
            return res.status(404).json({ message: "Course not found" });
        }
        if (courseRows[0].institute_user_id !== parseInt(instituteUserId)) {
            return res.status(403).json({ message: "Access denied" });
        }
        // Build dynamic update query
        const updateFields = [];
        const values = [];
        let paramCount = 1;
        Object.entries(updates).forEach(([key, value]) => {
            if (value !== undefined) {
                updateFields.push(`${key} = $${paramCount}`);
                values.push(value);
                paramCount++;
            }
        });
        if (updateFields.length === 0) {
            return res.status(400).json({ message: "No fields to update" });
        }
        values.push(courseId);
        const updateQuery = `
      UPDATE courses
      SET ${updateFields.join(", ")}, updated_at = now()
      WHERE id = $${paramCount}
      RETURNING id, institute_id, title, description, duration_hours, price, max_students, is_active, created_at, updated_at
    `;
        const { rows: updatedRows } = await client.query(updateQuery, values);
        await client.query("COMMIT");
        res.json({
            message: "Course updated successfully",
            course: updatedRows[0],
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
export const deleteCourse = async (req, res) => {
    const { courseId } = req.params;
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const instituteUserId = req.user.userId;
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        // Verify the course belongs to the institute
        const { rows: courseRows } = await client.query(`SELECT c.*, i.user_id as institute_user_id
       FROM courses c
       JOIN institutes i ON c.institute_id = i.id
       WHERE c.id = $1`, [courseId]);
        if (courseRows.length === 0) {
            return res.status(404).json({ message: "Course not found" });
        }
        if (courseRows[0].institute_user_id !== parseInt(instituteUserId)) {
            return res.status(403).json({ message: "Access denied" });
        }
        await client.query("DELETE FROM courses WHERE id = $1", [courseId]);
        await client.query("COMMIT");
        res.json({ message: "Course deleted successfully" });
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
//# sourceMappingURL=course-controller.js.map