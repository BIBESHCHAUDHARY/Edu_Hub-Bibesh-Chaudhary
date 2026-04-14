import pool from "../config/db.js";
const allowedSubjects = new Set([
    "sales",
    "support",
    "partnership",
    "feedback",
    "other",
]);
export const submitContact = async (req, res) => {
    const { firstName, lastName, email, phone, subject, message } = req.body;
    if (!firstName || !lastName || !email || !subject || !message) {
        return res.status(400).json({ message: "All fields are required" });
    }
    if (!allowedSubjects.has(subject)) {
        return res.status(400).json({ message: "Invalid subject" });
    }
    try {
        const { rows } = await pool.query(`
      INSERT INTO contact_submissions (first_name, last_name, email, phone, subject, message)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, first_name, last_name, email, phone, subject, message, status, created_at
      `, [firstName.trim(), lastName.trim(), email.trim(), phone?.trim() ?? null, subject, message.trim()]);
        return res.status(201).json({ submission: rows[0] });
    }
    catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
};
export const listAllContactSubmissions = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    if (req.user.role !== "admin")
        return res.status(403).json({ message: "Access denied" });
    try {
        const { rows } = await pool.query(`
      SELECT id, first_name, last_name, email, phone, subject, message, status, created_at
      FROM contact_submissions
      ORDER BY created_at DESC
      `);
        return res.json({ submissions: rows });
    }
    catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
};
//# sourceMappingURL=contact-controller.js.map