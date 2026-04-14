import pool from "../config/db.js";
/** Emit course-enrolled event to the student via Socket.IO and create a DB notification.
 *  Safe to call; logs errors without throwing.
 */
export async function emitCourseEnrolled(studentId, courseId, courseTitle) {
    try {
        const { getIO } = await import("../socket.js");
        const io = getIO();
        io.to(`student:${studentId}`).emit("course-enrolled", {
            course: { id: courseId, title: courseTitle },
        });
    }
    catch (err) {
        console.error("Failed to emit course-enrolled socket event:", err);
    }
    // Also create a persistent notification for the underlying user, if possible.
    try {
        const { rows } = await pool.query("SELECT user_id FROM students WHERE id = $1", [studentId]);
        const userId = rows[0]?.user_id;
        if (!userId)
            return;
        const title = "Course enrollment successful";
        const body = `You have been enrolled in ${courseTitle}.`;
        await pool.query("INSERT INTO notifications (user_id, title, body, type) VALUES ($1, $2, $3, $4)", [userId, title, body, "success"]);
    }
    catch (err) {
        console.error("Failed to create enrollment notification:", err);
    }
}
//# sourceMappingURL=emit-enrollment.js.map