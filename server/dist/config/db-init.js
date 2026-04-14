import pool from "./db.js";
export async function initializeDatabase() {
    const client = await pool.connect();
    try {
        await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        full_name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role VARCHAR(20) NOT NULL,
        phone VARCHAR(20),
        avatar_url TEXT,
        created_at TIMESTAMP DEFAULT now(),
        updated_at TIMESTAMP DEFAULT now()
      );
    `);
        await client.query(`
      CREATE TABLE IF NOT EXISTS institutes (
        id SERIAL PRIMARY KEY,
        user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        phone VARCHAR(20),
        address TEXT,
        instructors INT[] DEFAULT '{}',
        is_active BOOLEAN DEFAULT TRUE,
        subscription_plan_id INT,
        subscription_ends_at TIMESTAMP,
        created_by INT NOT NULL REFERENCES users(id),
        created_at TIMESTAMP DEFAULT now(),
        updated_at TIMESTAMP DEFAULT now()
      );
    `);
        await client.query(`
      CREATE TABLE IF NOT EXISTS subscription_plans (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        slug VARCHAR(100) UNIQUE NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        duration_days INT NOT NULL,
        features JSONB DEFAULT '[]',
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT now(),
        updated_at TIMESTAMP DEFAULT now()
      );
    `);
        await client.query(`
      CREATE TABLE IF NOT EXISTS subscription_payments (
        id SERIAL PRIMARY KEY,
        institute_id INT NOT NULL REFERENCES institutes(id) ON DELETE CASCADE,
        plan_id INT NOT NULL REFERENCES subscription_plans(id),
        amount DECIMAL(10,2) NOT NULL,
        provider VARCHAR(20) NOT NULL,
        provider_payment_id TEXT,
        status VARCHAR(20) NOT NULL DEFAULT 'pending',
        metadata JSONB DEFAULT '{}',
        created_at TIMESTAMP DEFAULT now()
      );
    `);
        await client.query(`
      CREATE TABLE IF NOT EXISTS students (
        id SERIAL PRIMARY KEY,
        user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        phone VARCHAR(20),
        created_at TIMESTAMP DEFAULT now(),
        updated_at TIMESTAMP DEFAULT now()
      );
    `);
        await client.query(`
      CREATE TABLE IF NOT EXISTS instructors (
        id SERIAL PRIMARY KEY,
        user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        institute_id INT NOT NULL REFERENCES institutes(id) ON DELETE CASCADE,
        phone_number VARCHAR(20),
        approved BOOLEAN DEFAULT FALSE,
        bio TEXT,
        created_at TIMESTAMP DEFAULT now(),
        updated_at TIMESTAMP DEFAULT now()
      );
    `);
        await client.query(`
      CREATE TABLE IF NOT EXISTS instructor_documents (
        id SERIAL PRIMARY KEY,
        instructor_id INT NOT NULL REFERENCES instructors(id) ON DELETE CASCADE,
        document_type VARCHAR(20) NOT NULL,
        file_path TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT now()
      );
    `);
        await client.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        slug VARCHAR(100) NOT NULL,
        institute_id INT REFERENCES institutes(id) ON DELETE CASCADE,
        created_by INT REFERENCES users(id),
        created_at TIMESTAMP DEFAULT now(),
        updated_at TIMESTAMP DEFAULT now(),
        UNIQUE(slug, institute_id)
      );
    `);
        await client.query(`
      CREATE TABLE IF NOT EXISTS tags (
        id SERIAL PRIMARY KEY,
        name VARCHAR(50) NOT NULL UNIQUE,
        created_at TIMESTAMP DEFAULT now()
      );
    `);
        await client.query(`
      CREATE TABLE IF NOT EXISTS courses (
        id SERIAL PRIMARY KEY,
        institute_id INT NOT NULL REFERENCES institutes(id) ON DELETE CASCADE,
        instructor_id INT REFERENCES instructors(id) ON DELETE SET NULL,
        title VARCHAR(255) NOT NULL,
        slug VARCHAR(255),
        description TEXT,
        duration_hours INT,
        price DECIMAL(10,2),
        max_students INT,
        thumbnail_url TEXT,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT now(),
        updated_at TIMESTAMP DEFAULT now()
      );
    `);
        await client.query(`
      CREATE TABLE IF NOT EXISTS course_categories (
        course_id INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
        category_id INT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
        PRIMARY KEY (course_id, category_id)
      );
    `);
        await client.query(`
      CREATE TABLE IF NOT EXISTS course_tags (
        course_id INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
        tag_id INT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
        PRIMARY KEY (course_id, tag_id)
      );
    `);
        await client.query(`
      CREATE TABLE IF NOT EXISTS course_content (
        id SERIAL PRIMARY KEY,
        course_id INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        content_type VARCHAR(20) NOT NULL,
        file_path TEXT,
        url TEXT,
        sort_order INT DEFAULT 0,
        duration_seconds INT,
        created_at TIMESTAMP DEFAULT now(),
        updated_at TIMESTAMP DEFAULT now()
      );
    `);
        await client.query(`
      CREATE TABLE IF NOT EXISTS bundles (
        id SERIAL PRIMARY KEY,
        institute_id INT NOT NULL REFERENCES institutes(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        price DECIMAL(10,2) NOT NULL,
        course_ids INT[] DEFAULT '{}',
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT now(),
        updated_at TIMESTAMP DEFAULT now()
      );
    `);
        await client.query(`
      CREATE TABLE IF NOT EXISTS enrollments (
        id SERIAL PRIMARY KEY,
        student_id INT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
        course_id INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
        enrolled_at TIMESTAMP DEFAULT now(),
        completed_at TIMESTAMP,
        progress_percent INT DEFAULT 0,
        certificate_url TEXT,
        UNIQUE(student_id, course_id)
      );
    `);
        await client.query(`
      CREATE TABLE IF NOT EXISTS payments (
        id SERIAL PRIMARY KEY,
        student_id INT NOT NULL REFERENCES students(id),
        course_id INT REFERENCES courses(id),
        bundle_id INT REFERENCES bundles(id),
        amount DECIMAL(10,2) NOT NULL,
        currency VARCHAR(10) DEFAULT 'NPR',
        provider VARCHAR(50) NOT NULL,
        provider_payment_id VARCHAR(255),
        status VARCHAR(20) NOT NULL,
        metadata JSONB DEFAULT '{}',
        created_at TIMESTAMP DEFAULT now(),
        updated_at TIMESTAMP DEFAULT now()
      );
    `);
        await client.query(`
      CREATE TABLE IF NOT EXISTS instructor_payouts (
        id SERIAL PRIMARY KEY,
        payment_id INT NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
        instructor_id INT NOT NULL REFERENCES instructors(id) ON DELETE CASCADE,
        amount DECIMAL(10,2) NOT NULL,
        created_at TIMESTAMP DEFAULT now()
      );
    `);
        await client.query(`
      CREATE TABLE IF NOT EXISTS reviews (
        id SERIAL PRIMARY KEY,
        student_id INT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
        course_id INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
        rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
        comment TEXT,
        created_at TIMESTAMP DEFAULT now(),
        updated_at TIMESTAMP DEFAULT now(),
        UNIQUE(student_id, course_id)
      );
    `);
        await client.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id SERIAL PRIMARY KEY,
        user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        body TEXT,
        type VARCHAR(50) DEFAULT 'info',
        read_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT now()
      );
    `);
        await client.query(`
      CREATE TABLE IF NOT EXISTS support_tickets (
        id SERIAL PRIMARY KEY,
        user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        user_role VARCHAR(20) NOT NULL,
        subject VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        status VARCHAR(20) DEFAULT 'open',
        admin_reply TEXT,
        replied_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT now(),
        updated_at TIMESTAMP DEFAULT now()
      );
    `);
        await client.query(`
      CREATE TABLE IF NOT EXISTS contact_submissions (
        id SERIAL PRIMARY KEY,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(30),
        subject VARCHAR(50) NOT NULL,
        message TEXT NOT NULL,
        status VARCHAR(20) DEFAULT 'new',
        created_at TIMESTAMP DEFAULT now(),
        updated_at TIMESTAMP DEFAULT now()
      );
    `);
        await client.query(`
      CREATE TABLE IF NOT EXISTS discussion_posts (
        id SERIAL PRIMARY KEY,
        course_id INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
        user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        parent_id INT REFERENCES discussion_posts(id) ON DELETE CASCADE,
        content TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT now(),
        updated_at TIMESTAMP DEFAULT now()
      );
    `);
        await client.query(`
      CREATE TABLE IF NOT EXISTS content_progress (
        id SERIAL PRIMARY KEY,
        enrollment_id INT NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
        content_id INT NOT NULL REFERENCES course_content(id) ON DELETE CASCADE,
        completed_at TIMESTAMP DEFAULT now(),
        UNIQUE(enrollment_id, content_id)
      );
    `);
        await client.query(`
      CREATE TABLE IF NOT EXISTS chat_messages (
        id SERIAL PRIMARY KEY,
        instructor_id INT NOT NULL REFERENCES instructors(id) ON DELETE CASCADE,
        student_id INT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
        sender_user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        body TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT now()
      );
    `);
        await client.query(`
      CREATE INDEX IF NOT EXISTS idx_chat_messages_pair ON chat_messages(instructor_id, student_id, created_at);
    `);
        await client.query(`
      CREATE INDEX IF NOT EXISTS idx_courses_institute ON courses(institute_id);
      CREATE INDEX IF NOT EXISTS idx_courses_instructor ON courses(instructor_id);
      CREATE INDEX IF NOT EXISTS idx_enrollments_student ON enrollments(student_id);
      CREATE INDEX IF NOT EXISTS idx_enrollments_course ON enrollments(course_id);
      CREATE INDEX IF NOT EXISTS idx_payments_student ON payments(student_id);
      CREATE INDEX IF NOT EXISTS idx_reviews_course ON reviews(course_id);
      CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
      CREATE INDEX IF NOT EXISTS idx_course_content_course ON course_content(course_id);
      CREATE INDEX IF NOT EXISTS idx_subscription_payments_institute ON subscription_payments(institute_id);
    `);
        await client.query(`
      INSERT INTO subscription_plans (name, slug, price, duration_days, features)
      VALUES ('Monthly', 'monthly', 100, 30, '[]')
      ON CONFLICT (slug) DO NOTHING;
    `);
        console.log("All tables are initialized!");
    }
    catch (err) {
        console.error("Error initializing database:", err);
        throw err;
    }
    finally {
        client.release();
    }
}
//# sourceMappingURL=db-init.js.map