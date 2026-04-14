import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import pool from "./config/db.js";
import { canChat } from "./services/chat-access.js";
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined");
}
let io = null;
const chatRoomName = (instructorId, studentId) => `chat:${instructorId}:${studentId}`;
export const initSocket = (httpServer) => {
    io = new Server(httpServer, {
        cors: {
            origin: "http://localhost:5173",
            credentials: true,
        },
    });
    io.use((socket, next) => {
        const token = socket.handshake.auth?.token ||
            socket.handshake.query?.token;
        if (!token) {
            return next(new Error("No token provided"));
        }
        try {
            const decoded = jwt.verify(token, JWT_SECRET);
            socket.data.user = {
                userId: decoded.userId,
                role: decoded.role,
                specificId: decoded.specificId,
            };
            next();
        }
        catch (err) {
            console.error("Socket auth error:", err);
            next(new Error("Invalid token"));
        }
    });
    io.on("connection", (socket) => {
        const user = socket.data?.user;
        if (user?.role === "STUDENT" && user.specificId != null) {
            socket.join(`student:${user.specificId}`);
        }
        if (user?.role === "INSTRUCTOR" && user.specificId != null) {
            socket.join(`instructor:${user.specificId}`);
        }
        socket.on("chat:join", async (payload) => {
            const instructorId = Number(payload?.instructorId);
            const studentId = Number(payload?.studentId);
            if (!Number.isFinite(instructorId) || !Number.isFinite(studentId)) {
                socket.emit("chat:error", { message: "Invalid conversation" });
                return;
            }
            if (!user) {
                socket.emit("chat:error", { message: "Unauthorized" });
                return;
            }
            if (user.role === "STUDENT") {
                if (user.specificId !== studentId) {
                    socket.emit("chat:error", { message: "Access denied" });
                    return;
                }
            }
            else if (user.role === "INSTRUCTOR") {
                if (user.specificId !== instructorId) {
                    socket.emit("chat:error", { message: "Access denied" });
                    return;
                }
            }
            else {
                socket.emit("chat:error", { message: "Access denied" });
                return;
            }
            try {
                const ok = await canChat(studentId, instructorId);
                if (!ok) {
                    socket.emit("chat:error", { message: "No chat with this user" });
                    return;
                }
                const room = chatRoomName(instructorId, studentId);
                const prev = socket.data.chatRoom;
                if (prev && prev !== room) {
                    await socket.leave(prev);
                }
                socket.data.chatRoom = room;
                await socket.join(room);
            }
            catch (e) {
                console.error(e);
                socket.emit("chat:error", { message: "Could not join chat" });
            }
        });
        socket.on("chat:send", async (payload) => {
            const instructorId = Number(payload?.instructorId);
            const studentId = Number(payload?.studentId);
            const text = String(payload?.text ?? "").trim();
            if (!user) {
                socket.emit("chat:error", { message: "Unauthorized" });
                return;
            }
            if (!Number.isFinite(instructorId) || !Number.isFinite(studentId)) {
                socket.emit("chat:error", { message: "Invalid conversation" });
                return;
            }
            if (!text) {
                socket.emit("chat:error", { message: "Message cannot be empty" });
                return;
            }
            if (text.length > 5000) {
                socket.emit("chat:error", {
                    message: "Message is too long (max 5000 characters)",
                });
                return;
            }
            if (user.role === "STUDENT") {
                if (user.specificId !== studentId) {
                    socket.emit("chat:error", { message: "Access denied" });
                    return;
                }
            }
            else if (user.role === "INSTRUCTOR") {
                if (user.specificId !== instructorId) {
                    socket.emit("chat:error", { message: "Access denied" });
                    return;
                }
            }
            else {
                socket.emit("chat:error", { message: "Access denied" });
                return;
            }
            try {
                const allowed = await canChat(studentId, instructorId);
                if (!allowed) {
                    socket.emit("chat:error", { message: "No chat with this user" });
                    return;
                }
                const senderUserId = Number(user.userId);
                const { rows } = await pool.query(`INSERT INTO chat_messages (instructor_id, student_id, sender_user_id, body)
             VALUES ($1, $2, $3, $4)
             RETURNING id, created_at`, [instructorId, studentId, senderUserId, text]);
                const row = rows[0];
                const room = chatRoomName(instructorId, studentId);
                await socket.join(room);
                io?.to(room).emit("chat:message", {
                    id: row.id,
                    instructorId,
                    studentId,
                    senderUserId,
                    body: text,
                    createdAt: row.created_at,
                });
            }
            catch (e) {
                console.error(e);
                socket.emit("chat:error", { message: "Failed to send message" });
            }
        });
    });
    return io;
};
export const getIO = () => {
    if (!io) {
        throw new Error("Socket.io not initialized");
    }
    return io;
};
//# sourceMappingURL=socket.js.map