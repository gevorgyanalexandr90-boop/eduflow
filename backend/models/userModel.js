import { db, sql } from '../config/database.js';
import { likeTerm, nowIso } from '../utils/helpers.js';

const PUBLIC_FIELDS = 'id, name, email, role, plan, headline, bio, avatar_color, created_at, last_login_at';

export const AVATAR_COLORS = ['#635BFF', '#00C9A7', '#FF7A59', '#F5A524', '#3B82F6', '#E5487A', '#8B5CF6', '#14B8A6'];

export const UserModel = {
  findById(id) {
    return sql(`SELECT ${PUBLIC_FIELDS} FROM users WHERE id = ?`).get(Number(id)) || null;
  },

  findByEmailWithHash(email) {
    return sql('SELECT * FROM users WHERE email = ?').get(String(email).toLowerCase()) || null;
  },

  emailExists(email) {
    return Boolean(sql('SELECT 1 FROM users WHERE email = ?').get(String(email).toLowerCase()));
  },

  create({ name, email, passwordHash, role = 'student', plan = 'free', headline = '', createdAt = nowIso() }) {
    const color = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
    const { lastInsertRowid } = sql(
      `INSERT INTO users (name, email, password_hash, role, plan, headline, avatar_color, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(name, email.toLowerCase(), passwordHash, role, plan, headline, color, createdAt);
    return this.findById(lastInsertRowid);
  },

  getPasswordHash(id) {
    return sql('SELECT password_hash FROM users WHERE id = ?').get(id)?.password_hash;
  },

  updateProfile(id, { name, headline, bio }) {
    sql('UPDATE users SET name = COALESCE(?, name), headline = COALESCE(?, headline), bio = COALESCE(?, bio) WHERE id = ?')
      .run(name ?? null, headline ?? null, bio ?? null, id);
    return this.findById(id);
  },

  updatePassword(id, passwordHash) {
    sql('UPDATE users SET password_hash = ? WHERE id = ?').run(passwordHash, id);
  },

  updatePlan(id, plan) {
    sql('UPDATE users SET plan = ? WHERE id = ?').run(plan, id);
    return this.findById(id);
  },

  touchLogin(id) {
    sql('UPDATE users SET last_login_at = ? WHERE id = ?').run(nowIso(), id);
  },

  adminUpdate(id, { role, plan }) {
    sql('UPDATE users SET role = COALESCE(?, role), plan = COALESCE(?, plan) WHERE id = ?').run(role ?? null, plan ?? null, id);
    return this.findById(id);
  },

  remove(id) {
    return sql('DELETE FROM users WHERE id = ?').run(id).changes > 0;
  },

  countAdmins() {
    return sql("SELECT COUNT(*) AS n FROM users WHERE role = 'admin'").get().n;
  },

  list({ search = '', role = '', page = 1, limit = 20 } = {}) {
    const where = [];
    const params = [];
    if (search) {
      where.push("(u.name LIKE ? ESCAPE '\\' OR u.email LIKE ? ESCAPE '\\')");
      params.push(likeTerm(search), likeTerm(search));
    }
    if (role) {
      where.push('u.role = ?');
      params.push(role);
    }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const total = db.prepare(`SELECT COUNT(*) AS n FROM users u ${whereSql}`).get(...params).n;
    const rows = db
      .prepare(
        `SELECT u.id, u.name, u.email, u.role, u.plan, u.avatar_color, u.created_at, u.last_login_at,
                (SELECT COUNT(*) FROM enrollments e WHERE e.user_id = u.id) AS enrollments,
                (SELECT COUNT(*) FROM lesson_progress p WHERE p.user_id = u.id) AS lessons_completed,
                (SELECT COALESCE(SUM(amount_paid), 0) FROM enrollments e WHERE e.user_id = u.id) AS total_spent
         FROM users u ${whereSql}
         ORDER BY u.created_at DESC
         LIMIT ? OFFSET ?`
      )
      .all(...params, limit, (page - 1) * limit);
    return { rows, total };
  },
};
