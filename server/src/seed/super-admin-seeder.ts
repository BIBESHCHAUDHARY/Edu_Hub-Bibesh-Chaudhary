import bcrypt from "bcrypt";
import dotenv from "dotenv";
import pool from "../config/db.js";

dotenv.config();

export async function seedSuperAdmin() {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        full_name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role VARCHAR(20) NOT NULL,
        created_at TIMESTAMP DEFAULT now(),
        updated_at TIMESTAMP DEFAULT now()
      );
    `);

    const superAdminEmail = process.env.SUPERADMIN_EMAIL;
    const superAdminPassword = process.env.SUPERADMIN_PASSWORD;

    const { rows } = await client.query(
      `SELECT * FROM users WHERE email = $1 AND role = 'admin'`,
      [superAdminEmail]
    );

    if (rows.length > 0) {
      console.log("Super Admin already exists!");
      await client.query("COMMIT");
      return;
    }

    const hashedPassword = await bcrypt.hash(superAdminPassword || "", 10);

    await client.query(
      `INSERT INTO users (full_name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)`,
      ["Super Admin", superAdminEmail, hashedPassword, "admin"]
    );

    await client.query("COMMIT");

    console.log("Super Admin created successfully!");
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Error seeding Super Admin:", err);
  } finally {
    client.release();
  }
}
