import { sql } from '../config/database.js';

export const InstructorModel = {
  list() {
    return sql('SELECT * FROM instructors ORDER BY name').all();
  },

  findById(id) {
    return sql('SELECT * FROM instructors WHERE id = ?').get(Number(id)) || null;
  },

  /** Instructor profile with aggregate teaching stats. */
  profile(id) {
    const instructor = this.findById(id);
    if (!instructor) return null;
    const stats = sql(
      `SELECT COUNT(*) AS course_count,
              COALESCE(SUM(students_count), 0) AS student_count,
              COALESCE(SUM(rating_count), 0) AS review_count,
              COALESCE(SUM(rating * rating_count) / NULLIF(SUM(rating_count), 0), 0) AS rating
       FROM courses WHERE instructor_id = ? AND is_published = 1`
    ).get(id);
    return { ...instructor, ...stats, rating: Math.round(stats.rating * 10) / 10 };
  },
};
