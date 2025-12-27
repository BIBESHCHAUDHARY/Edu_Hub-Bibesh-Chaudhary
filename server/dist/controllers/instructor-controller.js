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
    try {
        const { rows } = await client.query(`
      SELECT 
        instr.id AS instructorId,
        instr.phone_number,
        instr.approved,
        u.id AS userId,
        u.full_name,
        u.email,
        i.id AS instituteId,
        i.name AS instituteName,
        i.phone AS institutePhone,
        i.address AS instituteAddress,
        i.is_active AS instituteIsActive
      FROM instructors instr
      JOIN users u ON instr.user_id = u.id
      JOIN institutes i ON instr.institute_id = i.id
      ORDER BY instr.created_at DESC
    `);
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
//# sourceMappingURL=instructor-controller.js.map