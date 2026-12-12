const NOW = "(strftime('%Y-%m-%dT%H:%M:%fZ','now'))";

export const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student','instructor','admin')),
  plan          TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free','pro','premium')),
  headline      TEXT NOT NULL DEFAULT '',
  bio           TEXT NOT NULL DEFAULT '',
  avatar_color  TEXT NOT NULL DEFAULT '#635BFF',
  created_at    TEXT NOT NULL DEFAULT ${NOW},
  last_login_at TEXT
);

CREATE TABLE IF NOT EXISTS categories (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT NOT NULL UNIQUE COLLATE NOCASE,
  slug        TEXT NOT NULL UNIQUE,
  icon        TEXT NOT NULL DEFAULT 'BookOpen',
  color       TEXT NOT NULL DEFAULT '#635BFF',
  description TEXT NOT NULL DEFAULT '',
  created_at  TEXT NOT NULL DEFAULT ${NOW}
);

CREATE TABLE IF NOT EXISTS instructors (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  name             TEXT NOT NULL,
  title            TEXT NOT NULL DEFAULT '',
  bio              TEXT NOT NULL DEFAULT '',
  avatar_color     TEXT NOT NULL DEFAULT '#635BFF',
  years_experience INTEGER NOT NULL DEFAULT 5
);

CREATE TABLE IF NOT EXISTS courses (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  slug           TEXT NOT NULL UNIQUE,
  title          TEXT NOT NULL,
  subtitle       TEXT NOT NULL DEFAULT '',
  description    TEXT NOT NULL DEFAULT '',
  category_id    INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  instructor_id  INTEGER REFERENCES instructors(id) ON DELETE SET NULL,
  level          TEXT NOT NULL DEFAULT 'Beginner' CHECK (level IN ('Beginner','Intermediate','Advanced')),
  price          REAL NOT NULL DEFAULT 0 CHECK (price >= 0),
  language       TEXT NOT NULL DEFAULT 'English',
  objectives     TEXT NOT NULL DEFAULT '[]',
  requirements   TEXT NOT NULL DEFAULT '[]',
  theme          INTEGER NOT NULL DEFAULT 0,
  rating         REAL NOT NULL DEFAULT 0,
  rating_count   INTEGER NOT NULL DEFAULT 0,
  students_count INTEGER NOT NULL DEFAULT 0,
  is_featured    INTEGER NOT NULL DEFAULT 0,
  is_published   INTEGER NOT NULL DEFAULT 1,
  created_at     TEXT NOT NULL DEFAULT ${NOW},
  updated_at     TEXT NOT NULL DEFAULT ${NOW}
);

CREATE TABLE IF NOT EXISTS sections (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title     TEXT NOT NULL,
  position  INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS lessons (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  course_id        INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  section_id       INTEGER NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
  title            TEXT NOT NULL,
  description      TEXT NOT NULL DEFAULT '',
  video_url        TEXT NOT NULL DEFAULT '',
  duration_minutes INTEGER NOT NULL DEFAULT 5,
  position         INTEGER NOT NULL DEFAULT 0,
  is_preview       INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS enrollments (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id          INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id        INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  access_type      TEXT NOT NULL DEFAULT 'free' CHECK (access_type IN ('free','subscription','purchase','admin')),
  amount_paid      REAL NOT NULL DEFAULT 0,
  enrolled_at      TEXT NOT NULL DEFAULT ${NOW},
  last_accessed_at TEXT,
  last_lesson_id   INTEGER REFERENCES lessons(id) ON DELETE SET NULL,
  completed_at     TEXT,
  UNIQUE (user_id, course_id)
);

CREATE TABLE IF NOT EXISTS lesson_progress (
  user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id    INTEGER NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  course_id    INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  completed_at TEXT NOT NULL DEFAULT ${NOW},
  PRIMARY KEY (user_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS reviews (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  course_id   INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  user_id     INTEGER REFERENCES users(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL,
  rating      INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment     TEXT NOT NULL DEFAULT '',
  created_at  TEXT NOT NULL DEFAULT ${NOW}
);

CREATE INDEX IF NOT EXISTS idx_courses_category   ON courses(category_id);
CREATE INDEX IF NOT EXISTS idx_courses_instructor ON courses(instructor_id);
CREATE INDEX IF NOT EXISTS idx_lessons_course     ON lessons(course_id, section_id, position);
CREATE INDEX IF NOT EXISTS idx_sections_course    ON sections(course_id, position);
CREATE INDEX IF NOT EXISTS idx_enrollments_user   ON enrollments(user_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_course ON enrollments(course_id);
CREATE INDEX IF NOT EXISTS idx_progress_course    ON lesson_progress(user_id, course_id);
CREATE INDEX IF NOT EXISTS idx_reviews_course     ON reviews(course_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_reviews_user_course ON reviews(course_id, user_id) WHERE user_id IS NOT NULL;
`;
