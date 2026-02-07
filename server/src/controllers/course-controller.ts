import pool from "../config/db.js";
import type { Request, Response } from "express";
import type {
  CreateCourseBody,
  UpdateCourseBody,
  CourseContentBody,
} from "../types/course.js";
//Course Discover / Search (Public listing)
export const discoverCourses = async (req: Request, res: Response) => {
  const search = (req.query.search as string) || "";
  const institute_id = req.query.institute_id as string | undefined;
  const category_id = req.query.category_id as string | undefined;
  const min_price = req.query.min_price as string | undefined;
  const max_price = req.query.max_price as string | undefined;
    //Base SQL query: to get all the courses with institute name and average rating and review count
  try {
    let query = `
      SELECT c.id, c.institute_id, c.title, c.description, c.duration_hours, c.price, c.thumbnail_url, c.slug, c.created_at,
             i.name AS institute_name,
             (SELECT COALESCE(AVG(r.rating), 0) FROM reviews r WHERE r.course_id = c.id) AS avg_rating,
             (SELECT COUNT(*) FROM reviews r WHERE r.course_id = c.id) AS review_count
      FROM courses c
      JOIN institutes i ON c.institute_id = i.id
      WHERE c.is_active = TRUE AND i.is_active = TRUE
    `;
    const values: unknown[] = []; //parameter parameter list index like $1
    let idx = 1;
    if (search) {
      query += ` AND (c.title ILIKE $${idx} OR c.description ILIKE $${idx} OR i.name ILIKE $${idx})`;
      values.push(`%${search}%`);
      idx++;
    }
    if (institute_id) {
      query += ` AND c.institute_id = $${idx}`;
      values.push(institute_id);
      idx++;
    }
    if (category_id) {
      query += ` AND EXISTS (SELECT 1 FROM course_categories cc WHERE cc.course_id = c.id AND cc.category_id = $${idx})`;
      values.push(category_id);
      idx++;
    }
    if (min_price) {
      query += ` AND c.price >= $${idx}`;
      values.push(min_price);
      idx++;
    }
    if (max_price) {
      query += ` AND c.price <= $${idx}`;
      values.push(max_price);
      idx++;
    }
    query += ` ORDER BY c.created_at DESC LIMIT 50`;
    const { rows } = await pool.query(query, values);
    res.json({ courses: rows });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const getCourseById = async (req: Request, res: Response) => {
  const { courseId } = req.params;
  try {
    const { rows } = await pool.query(
      `SELECT c.*, i.name AS institute_name, u.full_name AS instructor_name
       FROM courses c
       JOIN institutes i ON c.institute_id = i.id
       LEFT JOIN instructors instr ON c.instructor_id = instr.id
       LEFT JOIN users u ON instr.user_id = u.id
       WHERE c.id = $1 AND c.is_active = TRUE`,
      [courseId]
    );
    if (rows.length === 0)
      return res.status(404).json({ message: "Course not found" });
    const avg = await pool.query(
      "SELECT COALESCE(AVG(rating), 0) AS avg_rating, COUNT(*) AS count FROM reviews WHERE course_id = $1",
      [courseId]
    );
    res.json({
      course: rows[0],
      averageRating: avg.rows[0]?.avg_rating,
      totalReviews: avg.rows[0]?.count ?? 0,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const createCourse = async (req: Request, res: Response) => {
  const {
    title,
    description,
    duration_hours,
    price,
    max_students,
    instructor_id,
    thumbnail_url,
  }: CreateCourseBody = req.body;

  if (!req.user) return res.status(401).json({ message: "Unauthorized" });

  if (!title) {
    return res.status(400).json({ message: "Course title is required" });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    let instituteId: number; //Variables declare garxa
    let instructorId: number | null = null;

    // Handle different user roles
    if (req.user.role === "INSTITUTE") {
      // Institute user - find their institute
      const { rows: instituteRows } = await client.query(
        "SELECT id FROM institutes WHERE user_id = $1 AND is_active = TRUE", 
      );
      //login user kun institue ko ho khojxa
      if (instituteRows.length === 0) {
        return res
          .status(403)
          .json({ message: "Institute not found or inactive" });
      }
      instituteId = instituteRows[0].id;

    } else if (req.user.role === "INSTRUCTOR") {
      // Instructor user - find their institute and instructor record
      const { rows: instructorRows } = await client.query( //yo login vayako instructor approved instructor xa ke xaena kun institue sanga jodako xa active xa
        `SELECT i.id as institute_id, instr.id as instructor_id
         FROM instructors instr
         JOIN institutes i ON instr.institute_id = i.id
         WHERE instr.user_id = $1 AND instr.approved = TRUE AND i.is_active = TRUE`,
        [req.user.userId]
      );

      if (instructorRows.length === 0) {
        return res
          .status(403)
          .json({
            message:
              "Instructor not found, not approved, or institute inactive",
          });
      }

      instituteId = instructorRows[0].institute_id;
      instructorId = instructorRows[0].instructor_id;
    } else {
      return res.status(403).json({ message: "Access denied" });
    }
    // Course Create Query
    const { rows: courseRows } = await client.query(
      `INSERT INTO courses (institute_id, instructor_id, title, description, duration_hours, price, max_students, thumbnail_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, institute_id, instructor_id, title, description, duration_hours, price, max_students, is_active, created_at, updated_at`,
      [
        instituteId,
        instructorId,
        title,
        description,
        duration_hours,
        price,
        max_students,
        thumbnail_url ?? null,
      ]
    );

    await client.query("COMMIT");

    res.status(201).json({
      message: "Course created successfully",
      course: courseRows[0],
    });
  } catch (err: any) {
    await client.query("ROLLBACK");
    console.error(err);
    res.status(500).json({ message: "Server error" });
  } finally {
    client.release();
  }
};
// List Courses Query
export const listCourses = async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });

  const client = await pool.connect();

  try {
    let instituteId: number;
    let instructorId: number | null = null;

    // Handle different user roles
    if (req.user.role === "INSTITUTE") {
      // Institute user - find their institute
      const { rows: instituteRows } = await client.query(
        "SELECT id FROM institutes WHERE user_id = $1 AND is_active = TRUE",
        [req.user.userId]
      );

      if (instituteRows.length === 0) {
        return res
          .status(403)
          .json({ message: "Institute not found or inactive" });
      }

      instituteId = instituteRows[0].id;
    } else if (req.user.role === "INSTRUCTOR") {
      // Instructor user - find their institute and instructor record
      // Instructor name join garxa
      const { rows: instructorRows } = await client.query( //yo login vayako instructor approved instructor xa ke xaena kun institue sanga jodako xa active xa
        `SELECT i.id as institute_id, instr.id as instructor_id 
         FROM instructors instr
         JOIN institutes i ON instr.institute_id = i.id
         WHERE instr.user_id = $1 AND instr.approved = TRUE AND i.is_active = TRUE`,
        [req.user.userId]
      );

      if (instructorRows.length === 0) {
        return res
          .status(403)
          .json({
            message:
              "Instructor not found, not approved, or institute inactive",
          });
      }

      instituteId = instructorRows[0].institute_id;
      instructorId = instructorRows[0].instructor_id;
    } else {
      return res.status(403).json({ message: "Access denied" });
    }
    // List Courses Query
    const { rows: courseRows } = await client.query( //instructor login vayai pani instituteId based list aauxa matlab instructor ley institue ko sabai course dekhna sakxa
      `SELECT c.id, c.institute_id, c.instructor_id, c.title, c.description, c.duration_hours, c.price, c.max_students, c.is_active, c.created_at, c.updated_at,
              u.full_name as instructor_name
       FROM courses c
       LEFT JOIN instructors i ON c.instructor_id = i.id
       LEFT JOIN users u ON i.user_id = u.id
       WHERE c.institute_id = $1
       ORDER BY c.created_at DESC`,
      [instituteId]
    );

    res.json({ courses: courseRows });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  } finally {
    client.release();
  }
};
// Update Course Query
export const updateCourse = async (req: Request, res: Response) => {
  const { courseId } = req.params;
  const updates: UpdateCourseBody = req.body;

  if (!req.user) return res.status(401).json({ message: "Unauthorized" });

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Get course details with institute and instructor info
    const { rows: courseRows } = await client.query( 
      `SELECT c.*, i.user_id as institute_user_id, instr.user_id as instructor_user_id
       FROM courses c
       JOIN institutes i ON c.institute_id = i.id
       LEFT JOIN instructors instr ON c.instructor_id = instr.id
       WHERE c.id = $1`,
      [courseId]
    );

    if (courseRows.length === 0) {
      return res.status(404).json({ message: "Course not found" });
    }

    const course = courseRows[0];
    let hasPermission = false;

    // Check permissions based on user role
    if (req.user.role === "INSTITUTE") {
      // Institute can update any course from their institute
      hasPermission = course.institute_user_id === parseInt(req.user.userId);
    } else if (req.user.role === "INSTRUCTOR") {
      // Instructor can update courses they created
      hasPermission = course.instructor_user_id === parseInt(req.user.userId);

      // yo kun course ko institue or insrtuctor ko query
      if (!hasPermission) {
        const { rows: instructorCheck } = await client.query(
          `SELECT 1 FROM instructors instr
           JOIN institutes i ON instr.institute_id = i.id
           WHERE instr.user_id = $1 AND i.user_id = $2 AND instr.approved = TRUE`,
          [req.user.userId, course.institute_user_id]
        );
        hasPermission = instructorCheck.length > 0;
      }
    }

    if (!hasPermission) {
      return res.status(403).json({ message: "Access denied" });
    }

    // Build dynamic update 
    const updateFields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;
    //update query matlab update ma j j aako xa loop garxa title, price
    Object.entries(updates).forEach(([key, value]) => {
      if (value !== undefined) {
        updateFields.push(`${key} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    });

    if (updateFields.length === 0) {
      return res.status(400).json({ message: "No fields to update" });
    }

    values.push(courseId);
    const updateQuery = `
      UPDATE courses
      SET ${updateFields.join(", ")}, updated_at = now()
      WHERE id = $${paramCount}
      RETURNING id, institute_id, title, description, duration_hours, price, max_students, is_active, created_at, updated_at
    `;

    const { rows: updatedRows } = await client.query(updateQuery, values);

    await client.query("COMMIT");

    res.json({
      message: "Course updated successfully",
      course: updatedRows[0],
    });
  } catch (err: any) {
    await client.query("ROLLBACK");
    console.error(err);
    res.status(500).json({ message: "Server error" });
  } finally {
    client.release();
  }
};

// export const deleteCourse = async (req: Request, res: Response) => {
//   const { courseId } = req.params;

//   if (!req.user) return res.status(401).json({ message: "Unauthorized" });

//   const client = await pool.connect();

//   try {
//     await client.query("BEGIN");

//     // Get course details with institute and instructor info
//     const { rows: courseRows } = await client.query(
//       `SELECT c.*, i.user_id as institute_user_id, instr.user_id as instructor_user_id
//        FROM courses c
//        JOIN institutes i ON c.institute_id = i.id
//        LEFT JOIN instructors instr ON c.instructor_id = instr.id
//        WHERE c.id = $1`,
//       [courseId]
//     );

//     if (courseRows.length === 0) {
//       return res.status(404).json({ message: "Course not found" });
//     }

//     const course = courseRows[0];
//     let hasPermission = false;

//     // Check permissions based on user role
//     if (req.user.role === "INSTITUTE") {
//       // Institute can delete any course from their institute
//       hasPermission = course.institute_user_id === parseInt(req.user.userId);
//     } else if (req.user.role === "INSTRUCTOR") {
//       // Instructor can delete courses they created
//       hasPermission = course.instructor_user_id === parseInt(req.user.userId);

//       // If not the creator, check if they belong to the same institute
//       if (!hasPermission) {
//         const { rows: instructorCheck } = await client.query(
//           `SELECT 1 FROM instructors instr
//            JOIN institutes i ON instr.institute_id = i.id
//            WHERE instr.user_id = $1 AND i.user_id = $2 AND instr.approved = TRUE`,
//           [req.user.userId, course.institute_user_id]
//         );
//         hasPermission = instructorCheck.length > 0;
//       }
//     }

//     if (!hasPermission) {
//       return res.status(403).json({ message: "Access denied" });
//     }

//     await client.query("DELETE FROM courses WHERE id = $1", [courseId]);

//     await client.query("COMMIT");

//     res.json({ message: "Course deleted successfully" });
//   } catch (err: any) {
//     await client.query("ROLLBACK");
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   } finally {
//     client.release();
//   }
// };

export const addCourseContent = async (req: Request, res: Response) => { //JSON
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const { courseId } = req.params;
  const {
    title,
    content_type,
    file_path,
    url,
    sort_order,
    duration_seconds,
  }: CourseContentBody = req.body;
  if (!title || !content_type)
    return res.status(400).json({ message: "title and content_type required" });

  try {
    const course = await pool.query( // yo user ley yo course ma content add garna milxa ke mildaina
      `SELECT c.id, c.institute_id FROM courses c
       JOIN institutes i ON c.institute_id = i.id
       WHERE c.id = $1 AND (i.user_id = $2 OR c.instructor_id IN (SELECT id FROM instructors WHERE user_id = $2))`,
      [courseId, req.user.userId]
    );
    if (course.rows.length === 0)
      return res
        .status(404)
        .json({ message: "Course not found or access denied" });

    const { rows } = await pool.query(
      `INSERT INTO course_content (course_id, title, content_type, file_path, url, sort_order, duration_seconds)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, course_id, title, content_type, file_path, url, sort_order, duration_seconds, created_at`,
      [
        courseId,
        title,
        content_type,
        file_path ?? null,
        url ?? null,
        sort_order ?? 0,
        duration_seconds ?? null,
      ]
    );
    res.status(201).json({ content: rows[0] });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

/** Add course content with file upload (photo, video, etc.). Expects multipart with optional file. */
export const addCourseContentUpload = async (req: Request, res: Response) => { //Multipart File Upload
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const { courseId } = req.params;
  const { title, content_type, url, sort_order, duration_seconds } =
    req.body as Record<string, string>;
  const file = (req as Request & { file?: { filename: string } }).file;
  if (!title || !content_type)
    return res.status(400).json({ message: "title and content_type required" });
  if (!file && !url)
    return res
      .status(400)
      .json({ message: "Provide either a file upload or url" });

  try {
    const course = await pool.query( //yo user ley yo course ma content add garna milxa ke mildaina
      `SELECT c.id FROM courses c
       JOIN institutes i ON c.institute_id = i.id
       WHERE c.id = $1 AND (i.user_id = $2 OR c.instructor_id IN (SELECT id FROM instructors WHERE user_id = $2))`,
      [courseId, req.user.userId]
    );
    if (course.rows.length === 0)
      return res
        .status(404)
        .json({ message: "Course not found or access denied" });

    const file_path = file ? file.filename : null;
    const { rows } = await pool.query(
      `INSERT INTO course_content (course_id, title, content_type, file_path, url, sort_order, duration_seconds)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, course_id, title, content_type, file_path, url, sort_order, duration_seconds, created_at`,
      [
        courseId,
        title,
        content_type,
        file_path,
        url || null,
        sort_order ? Number(sort_order) : 0,
        duration_seconds ? Number(duration_seconds) : null,
      ]
    );
    res.status(201).json({ content: rows[0] });
  } catch (err: unknown) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const listCourseContent = async (req: Request, res: Response) => {
  const { courseId } = req.params;
  try {
    const { rows } = await pool.query(
      `SELECT id, course_id, title, content_type, file_path, url, sort_order, duration_seconds, created_at
       FROM course_content WHERE course_id = $1 ORDER BY sort_order ASC, created_at ASC`,
      [courseId]
    );
    res.json({ content: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateCourseContent = async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const { courseId, contentId } = req.params;
  const { title, content_type, file_path, url, sort_order, duration_seconds } =
    req.body;

  try {
    const course = await pool.query(
      `SELECT c.id FROM courses c
       JOIN institutes i ON c.institute_id = i.id
       WHERE c.id = $1 AND (i.user_id = $2 OR c.instructor_id IN (SELECT id FROM instructors WHERE user_id = $2))`,
      [courseId, req.user.userId]
    );
    if (course.rows.length === 0)
      return res
        .status(404)
        .json({ message: "Course not found or access denied" });

    const { rowCount, rows } = await pool.query(
      `UPDATE course_content SET title = COALESCE($1, title), content_type = COALESCE($2, content_type),
        file_path = COALESCE($3, file_path), url = COALESCE($4, url), sort_order = COALESCE($5, sort_order),
        duration_seconds = COALESCE($6, duration_seconds), updated_at = now()
       WHERE id = $7 AND course_id = $8 RETURNING *`,
      [
        title,
        content_type,
        file_path,
        url,
        sort_order,
        duration_seconds,
        contentId,
        courseId,
      ]
    );
    if (rowCount === 0)
      return res.status(404).json({ message: "Content not found" });
    res.json({ content: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// export const deleteCourseContent = async (req: Request, res: Response) => {
//   if (!req.user) return res.status(401).json({ message: "Unauthorized" });
//   const { courseId, contentId } = req.params;

//   try {
//     const course = await pool.query(
//       `SELECT c.id FROM courses c JOIN institutes i ON c.institute_id = i.id
//        WHERE c.id = $1 AND (i.user_id = $2 OR c.instructor_id IN (SELECT id FROM instructors WHERE user_id = $2))`,
//       [courseId, req.user.userId]
//     );
//     if (course.rows.length === 0)
//       return res
//         .status(404)
//         .json({ message: "Course not found or access denied" });
//     const { rowCount } = await pool.query(
//       "DELETE FROM course_content WHERE id = $1 AND course_id = $2",
//       [contentId, courseId]
//     );
//     if (rowCount === 0)
//       return res.status(404).json({ message: "Content not found" });
//     res.json({ message: "Content deleted" });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// export const addCategoryToCourse = async (req: Request, res: Response) => {
//   if (!req.user) return res.status(401).json({ message: "Unauthorized" });
//   const { courseId } = req.params;
//   const { category_id } = req.body;
//   if (!category_id)
//     return res.status(400).json({ message: "category_id required" });

//   try {
//     await pool.query(
//       "INSERT INTO course_categories (course_id, category_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
//       [courseId, category_id]
//     );
//     res.json({ message: "Category added to course" });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// export const removeCategoryFromCourse = async (req: Request, res: Response) => {
//   if (!req.user) return res.status(401).json({ message: "Unauthorized" });
//   const { courseId, categoryId } = req.params;
//   try {
//     const { rowCount } = await pool.query(
//       "DELETE FROM course_categories WHERE course_id = $1 AND category_id = $2",
//       [courseId, categoryId]
//     );
//     if (rowCount === 0)
//       return res.status(404).json({ message: "Association not found" });
//     res.json({ message: "Category removed from course" });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };
