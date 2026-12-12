import { db, sql } from '../config/database.js';
import { likeTerm, nowIso, parseJsonArray } from '../utils/helpers.js';

const COURSE_SELECT = `
  SELECT c.*,
         cat.name  AS category_name,
         cat.slug  AS category_slug,
         cat.color AS category_color,
         cat.icon  AS category_icon,
         i.name    AS instructor_name,
         i.title   AS instructor_title,
         i.avatar_color AS instructor_avatar_color,
         (SELECT COUNT(*) FROM lessons l WHERE l.course_id = c.id) AS lesson_count,
         (SELECT COALESCE(SUM(l.duration_minutes), 0) FROM lessons l WHERE l.course_id = c.id) AS duration_minutes
  FROM courses c
  LEFT JOIN categories  cat ON cat.id = c.category_id
  LEFT JOIN instructors i   ON i.id   = c.instructor_id`;

const SORTS = {
  popular: 'c.students_count DESC',
  rating: 'c.rating DESC, c.rating_count DESC',
  newest: 'c.created_at DESC',
  'price-asc': 'c.price ASC, c.rating DESC',
  'price-desc': 'c.price DESC, c.rating DESC',
  title: 'c.title COLLATE NOCASE ASC',
};

export function serializeCourse(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    description: row.description,
    level: row.level,
    price: row.price,
    language: row.language,
    theme: row.theme,
    rating: Math.round(row.rating * 10) / 10,
    ratingCount: row.rating_count,
    studentsCount: row.students_count,
    isFeatured: Boolean(row.is_featured),
    isPublished: Boolean(row.is_published),
    lessonCount: row.lesson_count ?? 0,
    durationMinutes: row.duration_minutes ?? 0,
    objectives: parseJsonArray(row.objectives),
    requirements: parseJsonArray(row.requirements),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    category: row.category_id
      ? { id: row.category_id, name: row.category_name, slug: row.category_slug, color: row.category_color, icon: row.category_icon }
      : null,
    instructor: row.instructor_id
      ? { id: row.instructor_id, name: row.instructor_name, title: row.instructor_title, avatarColor: row.instructor_avatar_color }
      : null,
  };
}

export const CourseModel = {
  list({ search, category, level, price, sort = 'popular', featured, page = 1, limit = 12, includeUnpublished = false } = {}) {
    const where = [];
    const params = [];
    if (!includeUnpublished) where.push('c.is_published = 1');
    if (search) {
      const t = likeTerm(search);
      where.push(`(c.title LIKE ? ESCAPE '\\' OR c.subtitle LIKE ? ESCAPE '\\' OR c.description LIKE ? ESCAPE '\\'
                  OR i.name LIKE ? ESCAPE '\\' OR cat.name LIKE ? ESCAPE '\\')`);
      params.push(t, t, t, t, t);
    }
    if (category) {
      const slugs = String(category).split(',').filter(Boolean);
      where.push(`cat.slug IN (${slugs.map(() => '?').join(',')})`);
      params.push(...slugs);
    }
    if (level) {
      const levels = String(level).split(',').filter(Boolean);
      where.push(`c.level IN (${levels.map(() => '?').join(',')})`);
      params.push(...levels);
    }
    if (price === 'free') where.push('c.price = 0');
    if (price === 'paid') where.push('c.price > 0');
    if (featured) where.push('c.is_featured = 1');

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const order = SORTS[sort] || SORTS.popular;

    const total = db
      .prepare(
        `SELECT COUNT(*) AS n FROM courses c
         LEFT JOIN categories cat ON cat.id = c.category_id
         LEFT JOIN instructors i ON i.id = c.instructor_id ${whereSql}`
      )
      .get(...params).n;

    const rows = db
      .prepare(`${COURSE_SELECT} ${whereSql} ORDER BY ${order}, c.id ASC LIMIT ? OFFSET ?`)
      .all(...params, limit, (page - 1) * limit);

    return { courses: rows.map(serializeCourse), total };
  },

  findBySlug(slug) {
    return serializeCourse(sql(`${COURSE_SELECT} WHERE c.slug = ?`).get(slug));
  },

  findById(id) {
    return serializeCourse(sql(`${COURSE_SELECT} WHERE c.id = ?`).get(Number(id)));
  },

  slugExists(slug, exceptId = 0) {
    return Boolean(sql('SELECT 1 FROM courses WHERE slug = ? AND id != ?').get(slug, exceptId));
  },

  /** Sections with their ordered lessons. Video URLs are only included where `canWatch(lesson)` is true. */
  curriculum(courseId, canWatch = () => true) {
    const sections = sql('SELECT id, title, position FROM sections WHERE course_id = ? ORDER BY position, id').all(courseId);
    const lessons = sql(
      `SELECT id, section_id, title, description, video_url, duration_minutes, position, is_preview
       FROM lessons WHERE course_id = ? ORDER BY position, id`
    ).all(courseId);

    return sections.map((s) => ({
      id: s.id,
      title: s.title,
      position: s.position,
      lessons: lessons
        .filter((l) => l.section_id === s.id)
        .map((l) => {
          const lesson = {
            id: l.id,
            sectionId: l.section_id,
            title: l.title,
            description: l.description,
            durationMinutes: l.duration_minutes,
            position: l.position,
            isPreview: Boolean(l.is_preview),
          };
          if (canWatch(lesson)) lesson.videoUrl = l.video_url;
          return lesson;
        }),
    }));
  },

  /** All lessons of a course in curriculum order (section position, then lesson position). */
  orderedLessons(courseId) {
    return sql(
      `SELECT l.id, l.title, l.duration_minutes, l.section_id, s.title AS section_title
       FROM lessons l JOIN sections s ON s.id = l.section_id
       WHERE l.course_id = ?
       ORDER BY s.position, s.id, l.position, l.id`
    ).all(courseId);
  },

  create(data) {
    const now = nowIso();
    const { lastInsertRowid } = sql(
      `INSERT INTO courses (slug, title, subtitle, description, category_id, instructor_id, level, price, language,
                            objectives, requirements, theme, is_featured, is_published, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      data.slug, data.title, data.subtitle || '', data.description || '', data.categoryId ?? null, data.instructorId ?? null,
      data.level || 'Beginner', data.price ?? 0, data.language || 'English',
      JSON.stringify(data.objectives || []), JSON.stringify(data.requirements || []),
      data.theme ?? 0, data.isFeatured ? 1 : 0, data.isPublished === false ? 0 : 1, now, now
    );
    return this.findById(lastInsertRowid);
  },

  update(id, data) {
    const map = {
      slug: 'slug', title: 'title', subtitle: 'subtitle', description: 'description', categoryId: 'category_id',
      instructorId: 'instructor_id', level: 'level', price: 'price', language: 'language', theme: 'theme',
    };
    const sets = [];
    const params = [];
    for (const [key, column] of Object.entries(map)) {
      if (data[key] !== undefined) { sets.push(`${column} = ?`); params.push(data[key]); }
    }
    if (data.objectives !== undefined) { sets.push('objectives = ?'); params.push(JSON.stringify(data.objectives)); }
    if (data.requirements !== undefined) { sets.push('requirements = ?'); params.push(JSON.stringify(data.requirements)); }
    if (data.isFeatured !== undefined) { sets.push('is_featured = ?'); params.push(data.isFeatured ? 1 : 0); }
    if (data.isPublished !== undefined) { sets.push('is_published = ?'); params.push(data.isPublished ? 1 : 0); }
    sets.push('updated_at = ?');
    params.push(nowIso());
    db.prepare(`UPDATE courses SET ${sets.join(', ')} WHERE id = ?`).run(...params, id);
    return this.findById(id);
  },

  touch(id) {
    sql('UPDATE courses SET updated_at = ? WHERE id = ?').run(nowIso(), id);
  },

  remove(id) {
    return sql('DELETE FROM courses WHERE id = ?').run(id).changes > 0;
  },

  incrementStudents(id) {
    sql('UPDATE courses SET students_count = students_count + 1 WHERE id = ?').run(id);
  },

  /** Folds a new or changed review into the running average. */
  applyRating(id, newRating, previousRating = null) {
    const c = sql('SELECT rating, rating_count FROM courses WHERE id = ?').get(id);
    if (!c) return;
    let { rating, rating_count: count } = c;
    if (previousRating === null) {
      rating = (rating * count + newRating) / (count + 1);
      count += 1;
    } else if (count > 0) {
      rating = (rating * count - previousRating + newRating) / count;
    }
    sql('UPDATE courses SET rating = ?, rating_count = ? WHERE id = ?').run(rating, count, id);
  },

  /* ---------- Sections ---------- */
  findSection(id) {
    return sql('SELECT * FROM sections WHERE id = ?').get(Number(id)) || null;
  },
  createSection(courseId, title) {
    const pos = sql('SELECT COALESCE(MAX(position), -1) + 1 AS p FROM sections WHERE course_id = ?').get(courseId).p;
    const { lastInsertRowid } = sql('INSERT INTO sections (course_id, title, position) VALUES (?, ?, ?)').run(courseId, title, pos);
    this.touch(courseId);
    return this.findSection(lastInsertRowid);
  },
  updateSection(id, { title, position }) {
    sql('UPDATE sections SET title = COALESCE(?, title), position = COALESCE(?, position) WHERE id = ?')
      .run(title ?? null, position ?? null, id);
    return this.findSection(id);
  },
  removeSection(id) {
    return sql('DELETE FROM sections WHERE id = ?').run(id).changes > 0;
  },

  /* ---------- Lessons ---------- */
  findLesson(id) {
    return sql('SELECT * FROM lessons WHERE id = ?').get(Number(id)) || null;
  },
  createLesson(section, data) {
    const pos = sql('SELECT COALESCE(MAX(position), -1) + 1 AS p FROM lessons WHERE section_id = ?').get(section.id).p;
    const { lastInsertRowid } = sql(
      `INSERT INTO lessons (course_id, section_id, title, description, video_url, duration_minutes, position, is_preview)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(section.course_id, section.id, data.title, data.description || '', data.videoUrl || '', data.durationMinutes ?? 5, pos, data.isPreview ? 1 : 0);
    this.touch(section.course_id);
    return this.findLesson(lastInsertRowid);
  },
  updateLesson(id, data) {
    const lesson = this.findLesson(id);
    if (!lesson) return null;
    sql(
      `UPDATE lessons SET title = ?, description = ?, video_url = ?, duration_minutes = ?, is_preview = ?, section_id = ?, position = ?
       WHERE id = ?`
    ).run(
      data.title ?? lesson.title,
      data.description ?? lesson.description,
      data.videoUrl ?? lesson.video_url,
      data.durationMinutes ?? lesson.duration_minutes,
      data.isPreview === undefined ? lesson.is_preview : data.isPreview ? 1 : 0,
      data.sectionId ?? lesson.section_id,
      data.position ?? lesson.position,
      id
    );
    this.touch(lesson.course_id);
    return this.findLesson(id);
  },
  removeLesson(id) {
    return sql('DELETE FROM lessons WHERE id = ?').run(id).changes > 0;
  },
};
