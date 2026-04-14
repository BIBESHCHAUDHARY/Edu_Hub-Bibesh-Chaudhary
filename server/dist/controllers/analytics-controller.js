import pool from "../config/db.js";
export const adminAnalytics = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    if (req.user.role !== "admin")
        return res.status(403).json({ message: "Access denied" });
    try {
        const revenue = await pool.query("SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE status = 'completed'");
        const subscriptionRevenue = await pool.query("SELECT COALESCE(SUM(amount), 0) AS total FROM subscription_payments WHERE status = 'completed'");
        const students = await pool.query("SELECT COUNT(*) AS count FROM students");
        const instructors = await pool.query("SELECT COUNT(*) AS count FROM instructors");
        const institutes = await pool.query("SELECT COUNT(*) AS count FROM institutes WHERE is_active = TRUE");
        const courses = await pool.query("SELECT COUNT(*) AS count FROM courses WHERE is_active = TRUE");
        const enrollments = await pool.query("SELECT COUNT(*) AS count FROM enrollments");
        // Get recent activities using separate queries and combining in JS
        const recentInstitutes = await pool.query(`
      SELECT 'institute' as type, i.name as title, i.created_at as time
      FROM institutes i
      ORDER BY i.created_at DESC
      LIMIT 3
    `);
        const recentInstructors = await pool.query(`
      SELECT 'instructor' as type, u.full_name as title, inst.created_at as time
      FROM instructors inst
      JOIN users u ON inst.user_id = u.id
      ORDER BY inst.created_at DESC
      LIMIT 2
    `);
        const recentCourses = await pool.query(`
      SELECT 'course' as type, c.title as title, c.created_at as time
      FROM courses c
      ORDER BY c.created_at DESC
      LIMIT 2
    `);
        const recentPayments = await pool.query(`
      SELECT 'payment' as type, CONCAT('Payment of NPR ', p.amount) as title, p.created_at as time
      FROM payments p
      WHERE p.status = 'completed'
      ORDER BY p.created_at DESC
      LIMIT 2
    `);
        const recentSubscriptionPayments = await pool.query(`
      SELECT 'subscription_payment' as type, CONCAT('Subscription NPR ', sp.amount, ' - ', i.name) as title, sp.created_at as time
      FROM subscription_payments sp
      JOIN institutes i ON i.id = sp.institute_id
      WHERE sp.status = 'completed'
      ORDER BY sp.created_at DESC
      LIMIT 2
    `);
        // Combine and sort all activities
        const allActivities = [
            ...recentInstitutes.rows,
            ...recentInstructors.rows,
            ...recentCourses.rows,
            ...recentPayments.rows,
            ...recentSubscriptionPayments.rows,
        ]
            .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
            .slice(0, 8);
        // Get top performing institutes
        const topInstitutes = await pool.query(`
      SELECT 
        i.id,
        i.name,
        COUNT(DISTINCT c.id) as course_count,
        COUNT(DISTINCT e.id) as student_count
      FROM institutes i
      LEFT JOIN courses c ON c.institute_id = i.id
      LEFT JOIN enrollments e ON e.course_id = c.id
      WHERE i.is_active = TRUE
      GROUP BY i.id, i.name
      ORDER BY student_count DESC, course_count DESC
      LIMIT 5
    `);
        const courseRevenue = Number(revenue.rows[0]?.total ?? 0);
        const subRevenue = Number(subscriptionRevenue.rows[0]?.total ?? 0);
        res.json({
            totalRevenue: courseRevenue + subRevenue,
            courseRevenue,
            subscriptionRevenue: subRevenue,
            totalStudents: Number(students.rows[0]?.count ?? 0),
            totalInstructors: Number(instructors.rows[0]?.count ?? 0),
            totalInstitutes: Number(institutes.rows[0]?.count ?? 0),
            totalCourses: Number(courses.rows[0]?.count ?? 0),
            totalEnrollments: Number(enrollments.rows[0]?.count ?? 0),
            recentActivities: allActivities.map((row) => ({
                type: row.type,
                title: row.title,
                time: row.time,
            })),
            topInstitutes: topInstitutes.rows.map((row) => ({
                id: row.id,
                name: row.name,
                courses: Number(row.course_count ?? 0),
                students: Number(row.student_count ?? 0),
            })),
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
export const instituteAnalytics = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    const instituteId = req.user.instituteId ?? req.user.specificId;
    if (!instituteId)
        return res.status(403).json({ message: "Institute not found" });
    try {
        const revenue = await pool.query(`SELECT COALESCE(SUM(p.amount), 0) AS total FROM payments p
       JOIN courses c ON p.course_id = c.id WHERE c.institute_id = $1 AND p.status = 'completed'`, [instituteId]);
        const enrollments = await pool.query(`SELECT COUNT(*) AS count FROM enrollments e
       JOIN courses c ON e.course_id = c.id WHERE c.institute_id = $1`, [instituteId]);
        const courses = await pool.query("SELECT COUNT(*) AS count FROM courses WHERE institute_id = $1 AND is_active = TRUE", [instituteId]);
        const instructors = await pool.query("SELECT COUNT(*) AS count FROM instructors WHERE institute_id = $1 AND approved = TRUE", [instituteId]);
        // Get recent enrollments
        const recentEnrollments = await pool.query(`
      SELECT
        u.full_name as student_name,
        c.title as course_title,
        e.enrolled_at as enrollment_date
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      JOIN students s ON e.student_id = s.id
      JOIN users u ON s.user_id = u.id
      WHERE c.institute_id = $1
      ORDER BY e.enrolled_at DESC
      LIMIT 5
    `, [instituteId]);
        // Get top performing courses
        const topCourses = await pool.query(`
      SELECT
        c.id,
        c.title,
        COUNT(e.id) as enrollment_count,
        COALESCE(AVG(r.rating), 0) as avg_rating,
        COALESCE(SUM(p.amount), 0) as revenue
      FROM courses c
      LEFT JOIN enrollments e ON c.id = e.course_id
      LEFT JOIN reviews r ON c.id = r.course_id
      LEFT JOIN payments p ON c.id = p.course_id AND p.status = 'completed'
      WHERE c.institute_id = $1 AND c.is_active = TRUE
      GROUP BY c.id, c.title
      ORDER BY enrollment_count DESC
      LIMIT 5
    `, [instituteId]);
        res.json({
            totalRevenue: Number(revenue.rows[0]?.total ?? 0),
            totalEnrollments: Number(enrollments.rows[0]?.count ?? 0),
            totalCourses: Number(courses.rows[0]?.count ?? 0),
            totalInstructors: Number(instructors.rows[0]?.count ?? 0),
            recentEnrollments: recentEnrollments.rows.map((row) => ({
                student: row.student_name,
                course: row.course_title,
                time: row.enrollment_date,
            })),
            topCourses: topCourses.rows.map((row) => ({
                name: row.title,
                students: Number(row.enrollment_count ?? 0),
                rating: Number(row.avg_rating ?? 0),
                revenue: Number(row.revenue ?? 0),
            })),
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
export const instructorAnalytics = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    if (req.user.role !== "INSTRUCTOR")
        return res.status(403).json({ message: "Access denied" });
    try {
        // Get instructor's courses and stats
        const courses = await pool.query(`SELECT COUNT(*) AS count FROM courses WHERE instructor_id = $1 AND is_active = TRUE`, [req.user.specificId]);
        const enrollments = await pool.query(`SELECT COUNT(*) AS count FROM enrollments e
       JOIN courses c ON e.course_id = c.id WHERE c.instructor_id = $1`, [req.user.specificId]);
        const reviews = await pool.query(`SELECT COUNT(*) AS count FROM reviews r
       JOIN courses c ON r.course_id = c.id WHERE c.instructor_id = $1`, [req.user.specificId]);
        const students = await pool.query(`SELECT COUNT(DISTINCT e.student_id) AS count FROM enrollments e
       JOIN courses c ON e.course_id = c.id WHERE c.instructor_id = $1`, [req.user.specificId]);
        const revenue = await pool.query(`SELECT COALESCE(SUM(p.amount), 0) AS total FROM payments p
       JOIN courses c ON p.course_id = c.id WHERE c.instructor_id = $1 AND p.status = 'completed'`, [req.user.specificId]);
        const avgRating = await pool.query(`SELECT COALESCE(AVG(r.rating), 0) AS rating FROM reviews r
       JOIN courses c ON r.course_id = c.id WHERE c.instructor_id = $1`, [req.user.specificId]);
        // Get instructor's courses with details
        const myCourses = await pool.query(`SELECT
        c.id,
        c.title,
        c.is_active,
        c.created_at,
        COUNT(DISTINCT e.student_id) as student_count,
        COALESCE(AVG(r.rating), 0) as avg_rating,
        COALESCE(SUM(p.amount), 0) as revenue
      FROM courses c
      LEFT JOIN enrollments e ON c.id = e.course_id
      LEFT JOIN reviews r ON c.id = r.course_id
      LEFT JOIN payments p ON c.id = p.course_id AND p.status = 'completed'
      WHERE c.instructor_id = $1
      GROUP BY c.id, c.title, c.is_active, c.created_at
      ORDER BY c.created_at DESC`, [req.user.specificId]);
        // Recent activity (enrollments, reviews, etc.)
        const recentActivity = await pool.query(`
      SELECT 'enrollment' as type, CONCAT('New enrollment in ', c.title) as action, e.enrolled_at as time
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      WHERE c.instructor_id = $1
      UNION ALL
      SELECT 'review' as type, CONCAT('New review for ', c.title) as action, r.created_at as time
      FROM reviews r
      JOIN courses c ON r.course_id = c.id
      WHERE c.instructor_id = $1
      ORDER BY time DESC
      LIMIT 8
    `, [req.user.specificId]);
        res.json({
            totalCourses: Number(courses.rows[0]?.count ?? 0),
            totalEnrollments: Number(enrollments.rows[0]?.count ?? 0),
            totalStudents: Number(students.rows[0]?.count ?? 0),
            totalRevenue: Number(revenue.rows[0]?.total ?? 0),
            averageRating: Number(avgRating.rows[0]?.rating ?? 0),
            totalReviews: Number(reviews.rows[0]?.count ?? 0),
            myCourses: myCourses.rows.map((row) => ({
                id: row.id,
                title: row.title,
                students: Number(row.student_count ?? 0),
                rating: Number(row.avg_rating ?? 0),
                revenue: Number(row.revenue ?? 0),
                status: row.is_active ? "published" : "draft",
                lastUpdated: row.created_at,
            })),
            recentActivity: recentActivity.rows.map((row) => ({
                action: row.action,
                time: row.time,
                type: row.type,
            })),
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
export const studentAnalytics = async (req, res) => {
    if (!req.user)
        return res.status(401).json({ message: "Unauthorized" });
    if (req.user.role !== "STUDENT")
        return res.status(403).json({ message: "Access denied" });
    try {
        // Get student's enrollment stats
        const enrolledCourses = await pool.query(`SELECT COUNT(*) AS count FROM enrollments WHERE student_id = $1`, [req.user.specificId]);
        const completedCourses = await pool.query(`SELECT COUNT(*) AS count FROM enrollments e
       WHERE e.student_id = $1 AND e.completed_at IS NOT NULL`, [req.user.specificId]);
        // Get enrolled courses with progress (reviews are keyed by student_id + course_id, not enrollment_id)
        const myCourses = await pool.query(`SELECT
        c.id,
        c.title,
        u.full_name as instructor_name,
        COALESCE(e.progress_percent, 0) as progress,
        c.duration_hours,
        COALESCE(r.rating, 0) as rating,
        e.enrolled_at
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      LEFT JOIN instructors i ON c.instructor_id = i.id
      LEFT JOIN users u ON i.user_id = u.id
      LEFT JOIN reviews r ON r.student_id = e.student_id AND r.course_id = e.course_id
      WHERE e.student_id = $1
      ORDER BY e.enrolled_at DESC`, [req.user.specificId]);
        // Get certificates earned
        const certificates = await pool.query(`SELECT COUNT(*) AS count FROM enrollments e
       WHERE e.student_id = $1 AND e.certificate_url IS NOT NULL`, [req.user.specificId]);
        // Calculate total hours learned (estimated)
        const totalHours = await pool.query(`SELECT COALESCE(SUM(c.duration_hours * e.progress_percent / 100), 0) AS hours
       FROM enrollments e
       JOIN courses c ON e.course_id = c.id
       WHERE e.student_id = $1`, [req.user.specificId]);
        // Get upcoming deadlines (simplified - no assignments table exists yet)
        const upcomingDeadlines = await pool.query(`
      SELECT
        c.title as course_title,
        'Continue Learning' as task_type,
        'Complete course content' as task_title,
        e.enrolled_at as due_date
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      WHERE e.student_id = $1 AND e.completed_at IS NULL AND e.progress_percent < 100
      ORDER BY e.enrolled_at DESC
      LIMIT 5
    `, [req.user.specificId]);
        // Get achievements/recent activity
        const achievements = await pool.query(`
      SELECT
        'course_completed' as type,
        CONCAT('Completed ', c.title) as title,
        e.completed_at as date
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      WHERE e.student_id = $1 AND e.completed_at IS NOT NULL
      UNION ALL
      SELECT
        'course_enrolled' as type,
        CONCAT('Enrolled in ', c.title) as title,
        e.enrolled_at as date
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      WHERE e.student_id = $1
      ORDER BY date DESC
      LIMIT 5
    `, [req.user.specificId]);
        res.json({
            coursesEnrolled: Number(enrolledCourses.rows[0]?.count ?? 0),
            coursesCompleted: Number(completedCourses.rows[0]?.count ?? 0),
            hoursLearned: Math.round(Number(totalHours.rows[0]?.hours ?? 0)),
            certificatesEarned: Number(certificates.rows[0]?.count ?? 0),
            enrolledCourses: myCourses.rows.map((row) => ({
                id: row.id,
                title: row.title,
                instructor: row.instructor_name,
                progress: Number(row.progress ?? 0),
                rating: Number(row.rating ?? 0),
                enrolledAt: row.enrolled_at,
            })),
            upcomingDeadlines: upcomingDeadlines.rows.map((row) => ({
                course: row.course_title,
                task: row.task_title,
                dueDate: row.due_date,
            })),
            achievements: achievements.rows.map((row) => ({
                title: row.title,
                date: row.date,
                type: row.type,
            })),
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};
//# sourceMappingURL=analytics-controller.js.map