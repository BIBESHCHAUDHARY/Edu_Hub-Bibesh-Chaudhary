import pool from "../config/db.js";
export const listActiveBundlesPublic = async (_req, res) => {
    try {
        const { rows } = await pool.query(`SELECT b.id,
              b.name,
              b.description,
              b.price,
              b.course_ids,
              b.created_at,
              i.name AS institute_name
       FROM bundles b
       JOIN institutes i ON b.institute_id = i.id
       WHERE b.is_active = TRUE AND i.is_active = TRUE
       ORDER BY b.created_at DESC`);
        res.json({ bundles: rows });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
export const createBundle = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const instituteId = req.user.instituteId ?? req.user.specificId;
    if (!instituteId)
        return res.status(403).json({ message: "Institute not found" });
    const { name, description, price, course_ids } = req.body;
    if (!name || price == null)
        return res.status(400).json({ message: "name and price required" });
    try {
        const { rows } = await pool.query(`INSERT INTO bundles (institute_id, name, description, price, course_ids)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, institute_id, name, description, price, course_ids, is_active, created_at`, [instituteId, name, description ?? null, price, course_ids ? course_ids : []]);
        res.status(201).json({ bundle: rows[0] });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
export const listBundlesByInstitute = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const instituteId = req.user.instituteId ?? req.user.specificId;
    if (!instituteId)
        return res.status(403).json({ message: "Institute not found" });
    try {
        const { rows } = await pool.query(`SELECT id, name, description, price, course_ids, is_active, created_at
       FROM bundles WHERE institute_id = $1 ORDER BY created_at DESC`, [instituteId]);
        res.json({ bundles: rows });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
export const updateBundle = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const instituteId = req.user.instituteId ?? req.user.specificId;
    const { id } = req.params;
    const { name, description, price, course_ids, is_active } = req.body;
    try {
        const { rowCount, rows } = await pool.query(`UPDATE bundles SET name = COALESCE($1, name), description = COALESCE($2, description),
        price = COALESCE($3, price), course_ids = COALESCE($4, course_ids), is_active = COALESCE($5, is_active), updated_at = now()
       WHERE id = $6 AND institute_id = $7 RETURNING *`, [name, description, price, course_ids, is_active, id, instituteId]);
        if (rowCount === 0)
            return res.status(404).json({ message: "Bundle not found" });
        res.json({ bundle: rows[0] });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
export const deleteBundle = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const instituteId = req.user.instituteId ?? req.user.specificId;
    const { id } = req.params;
    try {
        const { rowCount } = await pool.query("DELETE FROM bundles WHERE id = $1 AND institute_id = $2", [id, instituteId]);
        if (rowCount === 0)
            return res.status(404).json({ message: "Bundle not found" });
        res.json({ message: "Bundle deleted" });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
//# sourceMappingURL=bundle-controller.js.map