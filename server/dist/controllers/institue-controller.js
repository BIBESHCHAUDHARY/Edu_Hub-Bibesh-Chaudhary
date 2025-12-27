import bcrypt from "bcrypt";
import pool from "../config/db.js";
export const createInstitute = async (req, res) => {
    const { name, email, phone, address, password, confirmPassword } = req.body;
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const superAdminId = req.user.userId;
    if (!name || !email || !password) {
        return res.status(400).json({ message: "All fields are required" });
    }
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        // 1️⃣ Check if email already exists in users
        const existing = await client.query(`SELECT * FROM users WHERE email = $1`, [email]);
        if (existing.rows.length > 0) {
            return res.status(400).json({ message: "Email already registered" });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        // 2️⃣ Insert into users table
        const { rows: userRows } = await client.query(`INSERT INTO users (full_name, email, password_hash, role)
       VALUES ($1, $2, $3, 'INSTITUTE')
       RETURNING id, full_name, email`, [name, email, hashedPassword]);
        const userId = userRows[0].id;
        // 3️⃣ Insert into institutes table
        const { rows: instituteRows } = await client.query(`INSERT INTO institutes (user_id, name, phone, address, created_by)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, user_id, name, phone, address, instructors, is_active`, [userId, name, phone, address, superAdminId]);
        await client.query("COMMIT");
        res.status(201).json({
            message: "Institute created successfully",
            institute: { ...instituteRows[0], email: userRows[0].email },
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
export async function toggleInstituteStatus(req, res) {
    const { instituteId } = req.params;
    const { isActive } = req.body;
    try {
        const { rowCount } = await pool.query(`
      UPDATE institutes
      SET is_active = $1, updated_at = now()
      WHERE id = $2
      `, [isActive, instituteId]);
        if (rowCount === 0) {
            return res.status(404).json({ message: "Institute not found" });
        }
        res.json({
            message: `Institute ${isActive ? "activated" : "deactivated"} successfully`,
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
}
export const listInstitutes = async (req, res) => {
    const client = await pool.connect();
    try {
        const { rows } = await client.query(`
      SELECT i.id, i.name, i.phone, i.address, i.is_active, u.email, i.instructors
      FROM institutes i
      JOIN users u ON i.user_id = u.id
      ORDER BY i.created_at DESC
    `);
        res.json({ institutes: rows });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
    finally {
        client.release();
    }
};
//# sourceMappingURL=institue-controller.js.map