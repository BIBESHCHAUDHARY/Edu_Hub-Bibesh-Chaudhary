import cors from "cors";
import express from "express";
import router from "./routes/index.js";
const app = express();
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api", router);
export default app;
//# sourceMappingURL=app.js.map