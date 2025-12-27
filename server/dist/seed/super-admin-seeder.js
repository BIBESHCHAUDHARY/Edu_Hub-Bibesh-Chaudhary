import bcrypt from "bcrypt";
import dotenv from "dotenv";
import pool from "../config/db.js";
dotenv.config();
export async function seedSuperAdmin() {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const superAdminEmail = process.env.SUPERADMIN_EMAIL;
        const superAdminPassword = process.env.SUPERADMIN_PASSWORD;
        if (!superAdminEmail || !superAdminPassword) {
            throw new Error("SUPERADMIN_EMAIL or SUPERADMIN_PASSWORD not set in .env");
        }
        const { rows } = await client.query(`SELECT * FROM users WHERE email = $1`, [superAdminEmail]);
        if (rows.length > 0) {
            console.log("Super Admin already exists!");
            await client.query("COMMIT");
            return;
        }
        const hashedPassword = await bcrypt.hash(superAdminPassword, 10);
        await client.query(`INSERT INTO users (full_name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)`, ["Super Admin", superAdminEmail, hashedPassword, "ADMIN"]);
        await client.query("COMMIT");
        console.log("Super Admin created successfully!");
    }
    catch (err) {
        await client.query("ROLLBACK");
        console.error("Error seeding Super Admin:", err);
    }
    finally {
        client.release();
    }
}
//# sourceMappingURL=super-admin-seeder.js.map