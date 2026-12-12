import { sql } from '../config/database.js';
import { lastNDays } from '../utils/helpers.js';

/** Fills a series so every day in the window is present (zero when there was no activity). */
function fillDays(days, rows, fields) {
  const byDay = new Map(rows.map((r) => [r.day, r]));
  return lastNDays(days).map((day) => {
    const row = byDay.get(day) || {};
    const out = { date: day };
    for (const f of fields) out[f] = Number(row[f] || 0);
    return out;
  });
}

const since = (days) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - (days - 1));
  return d.toISOString().slice(0, 10);
};

export const AnalyticsModel = {
  /* ------------------------------ Student ------------------------------ */
  studentActivity(userId, days = 30) {
    const rows = sql(
      `SELECT substr(p.completed_at, 1, 10) AS day, COUNT(*) AS lessons, COALESCE(SUM(l.duration_minutes), 0) AS minutes
       FROM lesson_progress p JOIN lessons l ON l.id = p.lesson_id
       WHERE p.user_id = ? AND substr(p.completed_at, 1, 10) >= ?
       GROUP BY day`
    ).all(userId, since(days));
    return fillDays(days, rows, ['lessons', 'minutes']);
  },

  studentTotals(userId) {
    return sql(
      `SELECT COUNT(*) AS lessons_completed, COALESCE(SUM(l.duration_minutes), 0) AS minutes_learned
       FROM lesson_progress p JOIN lessons l ON l.id = p.lesson_id WHERE p.user_id = ?`
    ).get(userId);
  },

  studentActiveDays(userId) {
    return sql(
      'SELECT DISTINCT substr(completed_at, 1, 10) AS day FROM lesson_progress WHERE user_id = ? ORDER BY day DESC'
    ).all(userId).map((r) => r.day);
  },

  studentCategoryMinutes(userId) {
    return sql(
      `SELECT cat.name AS name, cat.color AS color, COALESCE(SUM(l.duration_minutes), 0) AS minutes
       FROM lesson_progress p
       JOIN lessons l ON l.id = p.lesson_id
       JOIN courses c ON c.id = p.course_id
       LEFT JOIN categories cat ON cat.id = c.category_id
       WHERE p.user_id = ?
       GROUP BY cat.id ORDER BY minutes DESC`
    ).all(userId);
  },

  /* ------------------------------- Admin ------------------------------- */
  platformTotals() {
    return sql(
      `SELECT
         (SELECT COUNT(*) FROM users WHERE role = 'student') AS students,
         (SELECT COUNT(*) FROM users WHERE role = 'student' AND created_at >= ?) AS new_students_30d,
         (SELECT COUNT(*) FROM courses) AS courses,
         (SELECT COUNT(*) FROM courses WHERE is_published = 1) AS published_courses,
         (SELECT COUNT(*) FROM lessons) AS lessons,
         (SELECT COUNT(*) FROM categories) AS categories,
         (SELECT COUNT(*) FROM enrollments) AS enrollments,
         (SELECT COUNT(*) FROM enrollments WHERE enrolled_at >= ?) AS enrollments_30d,
         (SELECT COUNT(*) FROM enrollments WHERE completed_at IS NOT NULL) AS completions,
         (SELECT COALESCE(SUM(amount_paid), 0) FROM enrollments) AS revenue,
         (SELECT COALESCE(SUM(amount_paid), 0) FROM enrollments WHERE enrolled_at >= ?) AS revenue_30d,
         (SELECT COUNT(*) FROM lesson_progress) AS lessons_completed,
         (SELECT COUNT(*) FROM users WHERE plan IN ('pro','premium')) AS subscribers`
    ).get(since(30), since(30), since(30));
  },

  dailySeries(days = 30) {
    const enroll = sql(
      `SELECT substr(enrolled_at, 1, 10) AS day, COUNT(*) AS enrollments, COALESCE(SUM(amount_paid), 0) AS revenue
       FROM enrollments WHERE substr(enrolled_at, 1, 10) >= ? GROUP BY day`
    ).all(since(days));
    const signups = sql(
      `SELECT substr(created_at, 1, 10) AS day, COUNT(*) AS signups
       FROM users WHERE substr(created_at, 1, 10) >= ? GROUP BY day`
    ).all(since(days));
    const e = fillDays(days, enroll, ['enrollments', 'revenue']);
    const s = fillDays(days, signups, ['signups']);
    return e.map((row, i) => ({ ...row, signups: s[i].signups }));
  },

  topCourses(limit = 5) {
    return sql(
      `SELECT c.id, c.slug, c.title, c.theme, c.rating, c.price, cat.name AS category, cat.color AS color,
              COUNT(e.id) AS enrollments, COALESCE(SUM(e.amount_paid), 0) AS revenue,
              SUM(CASE WHEN e.completed_at IS NOT NULL THEN 1 ELSE 0 END) AS completions
       FROM courses c
       LEFT JOIN enrollments e ON e.course_id = c.id
       LEFT JOIN categories cat ON cat.id = c.category_id
       GROUP BY c.id ORDER BY enrollments DESC, c.students_count DESC LIMIT ?`
    ).all(limit);
  },

  enrollmentsByCategory() {
    return sql(
      `SELECT cat.name AS name, cat.color AS color, COUNT(e.id) AS value
       FROM categories cat
       LEFT JOIN courses c ON c.category_id = cat.id
       LEFT JOIN enrollments e ON e.course_id = c.id
       GROUP BY cat.id HAVING value > 0 ORDER BY value DESC`
    ).all();
  },

  planDistribution() {
    return sql("SELECT plan, COUNT(*) AS value FROM users WHERE role = 'student' GROUP BY plan").all();
  },

  recentEnrollments(limit = 8) {
    return sql(
      `SELECT e.id, e.enrolled_at, e.amount_paid, e.access_type,
              u.id AS user_id, u.name AS user_name, u.avatar_color, c.title AS course_title, c.slug AS course_slug
       FROM enrollments e JOIN users u ON u.id = e.user_id JOIN courses c ON c.id = e.course_id
       ORDER BY e.enrolled_at DESC LIMIT ?`
    ).all(limit);
  },
};
