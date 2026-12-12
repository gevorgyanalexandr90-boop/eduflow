import { sql } from '../config/database.js';
import { nowIso } from '../utils/helpers.js';
import { CourseModel, serializeCourse } from './courseModel.js';

export const EnrollmentModel = {
  find(userId, courseId) {
    return sql('SELECT * FROM enrollments WHERE user_id = ? AND course_id = ?').get(userId, courseId) || null;
  },

  create({ userId, courseId, accessType, amountPaid = 0 }) {
    const now = nowIso();
    sql(
      `INSERT INTO enrollments (user_id, course_id, access_type, amount_paid, enrolled_at, last_accessed_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(userId, courseId, accessType, amountPaid, now, now);
    CourseModel.incrementStudents(courseId);
    return this.find(userId, courseId);
  },

  completedLessonIds(userId, courseId) {
    return sql('SELECT lesson_id FROM lesson_progress WHERE user_id = ? AND course_id = ?')
      .all(userId, courseId)
      .map((r) => r.lesson_id);
  },

  setLessonComplete(userId, lesson, completed) {
    if (completed) {
      sql('INSERT OR IGNORE INTO lesson_progress (user_id, lesson_id, course_id, completed_at) VALUES (?, ?, ?, ?)')
        .run(userId, lesson.id, lesson.course_id, nowIso());
    } else {
      sql('DELETE FROM lesson_progress WHERE user_id = ? AND lesson_id = ?').run(userId, lesson.id);
    }
    return this.refreshCompletion(userId, lesson.course_id);
  },

  /** Marks the enrollment completed when every lesson is done (and un-marks it otherwise). */
  refreshCompletion(userId, courseId) {
    const { total } = sql('SELECT COUNT(*) AS total FROM lessons WHERE course_id = ?').get(courseId);
    const { done } = sql('SELECT COUNT(*) AS done FROM lesson_progress WHERE user_id = ? AND course_id = ?').get(userId, courseId);
    const isComplete = total > 0 && done >= total;
    const enrollment = this.find(userId, courseId);
    if (enrollment) {
      if (isComplete && !enrollment.completed_at) {
        sql('UPDATE enrollments SET completed_at = ? WHERE id = ?').run(nowIso(), enrollment.id);
      } else if (!isComplete && enrollment.completed_at) {
        sql('UPDATE enrollments SET completed_at = NULL WHERE id = ?').run(enrollment.id);
      }
    }
    return { total, done, percent: total ? Math.round((done / total) * 100) : 0, isComplete };
  },

  touch(userId, courseId, lessonId) {
    sql('UPDATE enrollments SET last_accessed_at = ?, last_lesson_id = ? WHERE user_id = ? AND course_id = ?')
      .run(nowIso(), lessonId ?? null, userId, courseId);
  },

  /** A user's enrolled courses with progress and the next lesson to watch. */
  listForUser(userId) {
    const rows = sql(
      `SELECT e.*, c.*, e.id AS enrollment_id,
              cat.name AS category_name, cat.slug AS category_slug, cat.color AS category_color, cat.icon AS category_icon,
              i.name AS instructor_name, i.title AS instructor_title, i.avatar_color AS instructor_avatar_color,
              (SELECT COUNT(*) FROM lessons l WHERE l.course_id = c.id) AS lesson_count,
              (SELECT COALESCE(SUM(l.duration_minutes), 0) FROM lessons l WHERE l.course_id = c.id) AS duration_minutes,
              (SELECT COUNT(*) FROM lesson_progress p WHERE p.user_id = e.user_id AND p.course_id = c.id) AS completed_count
       FROM enrollments e
       JOIN courses c ON c.id = e.course_id
       LEFT JOIN categories cat ON cat.id = c.category_id
       LEFT JOIN instructors i ON i.id = c.instructor_id
       WHERE e.user_id = ?
       ORDER BY COALESCE(e.last_accessed_at, e.enrolled_at) DESC`
    ).all(userId);

    return rows.map((row) => {
      const course = serializeCourse({ ...row, id: row.course_id, created_at: row.created_at });
      const completedIds = new Set(this.completedLessonIds(userId, row.course_id));
      const ordered = CourseModel.orderedLessons(row.course_id);
      const next = ordered.find((l) => !completedIds.has(l.id)) || null;
      const lastLesson = ordered.find((l) => l.id === row.last_lesson_id) || null;
      return {
        enrollmentId: row.enrollment_id,
        course,
        accessType: row.access_type,
        amountPaid: row.amount_paid,
        enrolledAt: row.enrolled_at,
        lastAccessedAt: row.last_accessed_at,
        completedAt: row.completed_at,
        progress: {
          completed: row.completed_count,
          total: row.lesson_count,
          percent: row.lesson_count ? Math.round((row.completed_count / row.lesson_count) * 100) : 0,
        },
        lastLesson: lastLesson ? { id: lastLesson.id, title: lastLesson.title } : null,
        nextLesson: next
          ? { id: next.id, title: next.title, durationMinutes: next.duration_minutes, sectionTitle: next.section_title }
          : null,
      };
    });
  },
};
