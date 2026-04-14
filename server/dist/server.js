import http from "http";
import dotenv from "dotenv";
import app from "./app.js";
import pool from "./config/db.js";
import { initializeDatabase } from "./config/db-init.js";
import { seedSuperAdmin } from "./seed/super-admin-seeder.js";
import { initSocket } from "./socket.js";
dotenv.config();
const PORT = process.env.PORT;
async function startServer() {
    try {
        await pool.query("SELECT 1");
        await initializeDatabase();
        await seedSuperAdmin();
        const server = http.createServer(app);
        initSocket(server);
        server.listen(PORT, () => {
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