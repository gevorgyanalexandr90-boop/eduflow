import { sql } from '../config/database.js';

export const CategoryModel = {
  list() {
    return sql(
      `SELECT c.*,
              (SELECT COUNT(*) FROM courses co WHERE co.category_id = c.id AND co.is_published = 1) AS course_count,
              (SELECT COALESCE(SUM(students_count), 0) FROM courses co WHERE co.category_id = c.id) AS student_count
       FROM categories c ORDER BY c.name`
    ).all();
  },

  findById(id) {
    return sql('SELECT * FROM categories WHERE id = ?').get(Number(id)) || null;
  },

  findBySlug(slug) {
    return sql('SELECT * FROM categories WHERE slug = ?').get(slug) || null;
  },

  create({ name, slug, icon, color, description }) {
    const { lastInsertRowid } = sql(
      'INSERT INTO categories (name, slug, icon, color, description) VALUES (?, ?, ?, ?, ?)'
    ).run(name, slug, icon, color, description);
    return this.findById(lastInsertRowid);
  },

  update(id, { name, slug, icon, color, description }) {
    sql(
      `UPDATE categories SET name = COALESCE(?, name), slug = COALESCE(?, slug), icon = COALESCE(?, icon),
              color = COALESCE(?, color), description = COALESCE(?, description) WHERE id = ?`
    ).run(name ?? null, slug ?? null, icon ?? null, color ?? null, description ?? null, id);
    return this.findById(id);
  },

  remove(id) {
    return sql('DELETE FROM categories WHERE id = ?').run(id).changes > 0;
  },
};
