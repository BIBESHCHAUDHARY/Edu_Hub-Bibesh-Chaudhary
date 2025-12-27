import app from "./app.js";
import dotenv from "dotenv";
import pool from "./config/db.js";
import { initializeDatabase } from "./config/db-init.js";
import { seedSuperAdmin } from "./seed/super-admin-seeder.js";
dotenv.config();
const PORT = process.env.PORT;
async function startServer() {
    try {
        await pool.query("SELECT 1");
        await initializeDatabase();
        await seedSuperAdmin();
        app.listen(PORT, () => {
            console.log(`Server started successfully on port ${PORT}.`);
        });
    }
    catch (error) {
        console.error("Error starting server:", error);
        process.exit(1);
    }
}
startServer();
//# sourceMappingURL=server.js.map