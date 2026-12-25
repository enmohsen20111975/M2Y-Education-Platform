// Database Manager Module
// Handles SQLite database connections and queries using sql.js

class DatabaseManager {
    constructor() {
        this.db = null;
        this.sqlJS = null;
        this.dbPath = 'courses.db';
        this.ready = false;
    }

    async init() {
        try {
            // Load sql.js library
            this.sqlJS = await initSqlJs({
                locateFile: file => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/${file}`
            });

            // Fetch and load the database
            const response = await fetch(this.dbPath);
            if (!response.ok) {
                throw new Error(`Failed to load database: ${response.statusText}`);
            }

            const buffer = await response.arrayBuffer();
            this.db = new this.sqlJS.Database(new Uint8Array(buffer));
            this.ready = true;

            console.log('Database loaded successfully');
            return true;
        } catch (error) {
            console.error('Database initialization error:', error);
            this.ready = false;
            return false;
        }
    }

    // Execute a SQL query
    query(sql, params = []) {
        if (!this.ready || !this.db) {
            throw new Error('Database not initialized');
        }

        try {
            const stmt = this.db.prepare(sql);
            if (params.length > 0) {
                stmt.bind(params);
            }

            const results = [];
            while (stmt.step()) {
                const row = stmt.getAsObject();
                results.push(row);
            }
            stmt.free();

            return results;
        } catch (error) {
            console.error('Query error:', error);
            throw error;
        }
    }

    // Get all courses
    getCourses(limit = null) {
        let sql = 'SELECT * FROM courses';
        if (limit) {
            sql += ` LIMIT ${limit}`;
        }
        return this.query(sql);
    }

    // Get courses by category
    getCoursesByCategory(category) {
        return this.query('SELECT * FROM courses WHERE category = ?', [category]);
    }

    // Get courses by language
    getCoursesByLanguage(language) {
        return this.query('SELECT * FROM courses WHERE language = ?', [language]);
    }

    // Get course statistics
    getCourseStats() {
        const stats = {
            total: this.query('SELECT COUNT(*) as count FROM courses')[0].count,
            byCategory: {},
            byLanguage: {},
            totalLessons: this.query('SELECT COUNT(*) as count FROM lessons')[0].count
        };

        // Get category breakdown
        const categories = this.query('SELECT category, COUNT(*) as count FROM courses GROUP BY category');
        categories.forEach(cat => {
            stats.byCategory[cat.category] = cat.count;
        });

        // Get language breakdown
        const languages = this.query('SELECT language_name, COUNT(*) as count FROM courses GROUP BY language_name');
        languages.forEach(lang => {
            stats.byLanguage[lang.language_name] = lang.count;
        });

        return stats;
    }

    // Get lessons for a course
    getLessons(courseId) {
        return this.query('SELECT * FROM lessons WHERE course_id = ? ORDER BY idx', [courseId]);
    }

    // Get all lessons
    getAllLessons(limit = null) {
        let sql = 'SELECT l.*, c.title as course_title, c.category FROM lessons l JOIN courses c ON l.course_id = c.id';
        if (limit) {
            sql += ` LIMIT ${limit}`;
        }
        return this.query(sql);
    }

    // Get courses with lesson count
    getCoursesWithLessonCount() {
        return this.query(`
            SELECT c.*, COUNT(l.id) as actual_lesson_count 
            FROM courses c 
            LEFT JOIN lessons l ON c.id = l.course_id 
            GROUP BY c.id
        `);
    }

    // Get top courses by various metrics
    getTopCourses(metric = 'lesson_count', limit = 10) {
        const validMetrics = ['lesson_count', 'duration_min', 'author_subscribers'];
        if (!validMetrics.includes(metric)) {
            metric = 'lesson_count';
        }

        return this.query(`SELECT * FROM courses ORDER BY ${metric} DESC LIMIT ?`, [limit]);
    }

    // Search courses
    searchCourses(searchTerm) {
        return this.query(`
            SELECT * FROM courses 
            WHERE title LIKE ? OR description LIKE ? OR author_name LIKE ? OR tags LIKE ?
        `, [`%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`]);
    }

    // Get aggregated data for reporting
    getAggregatedData() {
        return {
            coursesByCategory: this.query(`
                SELECT category, 
                       COUNT(*) as count, 
                       AVG(duration_min) as avg_duration,
                       SUM(lesson_count) as total_lessons
                FROM courses 
                GROUP BY category
            `),
            coursesByLanguage: this.query(`
                SELECT language_name, 
                       COUNT(*) as count,
                       AVG(duration_min) as avg_duration
                FROM courses 
                GROUP BY language_name
            `),
            topAuthors: this.query(`
                SELECT author_name, 
                       COUNT(*) as course_count,
                       SUM(lesson_count) as total_lessons,
                       MAX(author_subscribers) as subscribers
                FROM courses 
                WHERE author_name IS NOT NULL
                GROUP BY author_name 
                ORDER BY course_count DESC 
                LIMIT 20
            `),
            recentCourses: this.query(`
                SELECT * FROM courses 
                ORDER BY published_at DESC 
                LIMIT 20
            `)
        };
    }

    // Get data formatted for charts
    getChartData() {
        const coursesByCategory = this.query(`
            SELECT category, COUNT(*) as count 
            FROM courses 
            GROUP BY category 
            ORDER BY count DESC
        `);

        const coursesByLanguage = this.query(`
            SELECT language_name, COUNT(*) as count 
            FROM courses 
            GROUP BY language_name 
            ORDER BY count DESC 
            LIMIT 10
        `);

        const durationDistribution = this.query(`
            SELECT 
                CASE 
                    WHEN duration_min < 60 THEN '0-1h'
                    WHEN duration_min < 180 THEN '1-3h'
                    WHEN duration_min < 360 THEN '3-6h'
                    WHEN duration_min < 720 THEN '6-12h'
                    ELSE '12h+'
                END as duration_range,
                COUNT(*) as count
            FROM courses
            GROUP BY duration_range
            ORDER BY 
                CASE duration_range
                    WHEN '0-1h' THEN 1
                    WHEN '1-3h' THEN 2
                    WHEN '3-6h' THEN 3
                    WHEN '6-12h' THEN 4
                    ELSE 5
                END
        `);

        return {
            categoryData: {
                labels: coursesByCategory.map(row => row.category),
                values: coursesByCategory.map(row => row.count)
            },
            languageData: {
                labels: coursesByLanguage.map(row => row.language_name),
                values: coursesByLanguage.map(row => row.count)
            },
            durationData: {
                labels: durationDistribution.map(row => row.duration_range),
                values: durationDistribution.map(row => row.count)
            }
        };
    }

    // Close database connection
    close() {
        if (this.db) {
            this.db.close();
            this.ready = false;
        }
    }

    // Check if database is ready
    isReady() {
        return this.ready;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DatabaseManager;
}
