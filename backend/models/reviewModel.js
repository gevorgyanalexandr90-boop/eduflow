import { sql } from '../config/database.js';
import { nowIso } from '../utils/helpers.js';

export const ReviewModel = {
  listForCourse(courseId, limit = 20) {
    return sql(
      `SELECT r.id, r.rating, r.comment, r.created_at, r.author_name, r.user_id, u.avatar_color
       FROM reviews r LEFT JOIN users u ON u.id = r.user_id
       WHERE r.course_id = ? ORDER BY r.created_at DESC LIMIT ?`
    )
      .all(courseId, limit)
      .map((r) => ({
        id: r.id,
        rating: r.rating,
        comment: r.comment,
        createdAt: r.created_at,
        author: { id: r.user_id, name: r.author_name, avatarColor: r.avatar_color || '#8B5CF6' },
      }));
  },

  /** Count of reviews for each star value, 5 → 1. */
  breakdown(courseId) {
    const rows = sql('SELECT rating, COUNT(*) AS n FROM reviews WHERE course_id = ? GROUP BY rating').all(courseId);
    const total = rows.reduce((s, r) => s + r.n, 0);
    return [5, 4, 3, 2, 1].map((stars) => {
      const n = rows.find((r) => r.rating === stars)?.n || 0;
      return { stars, count: n, percent: total ? Math.round((n / total) * 100) : 0 };
    });
  },

  findByUser(courseId, userId) {
    return sql('SELECT * FROM reviews WHERE course_id = ? AND user_id = ?').get(courseId, userId) || null;
  },

  /** Creates the user's review or updates their existing one. Returns the previous rating (or null). */
  upsert({ courseId, user, rating, comment }) {
    const existing = this.findByUser(courseId, user.id);
    if (existing) {
      sql('UPDATE reviews SET rating = ?, comment = ?, author_name = ?, created_at = ? WHERE id = ?')
        .run(rating, comment, user.name, nowIso(), existing.id);
      return existing.rating;
    }
    sql('INSERT INTO reviews (course_id, user_id, author_name, rating, comment, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(courseId, user.id, user.name, rating, comment, nowIso());
    return null;
  },
};
