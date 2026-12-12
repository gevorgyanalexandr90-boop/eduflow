import { db, transaction } from '../config/database.js';
import { hashPassword } from '../utils/security.js';
import { slugify } from '../utils/helpers.js';
import { categories, courses, instructors } from './data/catalog.js';
import { legacyLessonVideoUrls, lessonVideoUrls } from './data/videos.js';
import { demoAccounts, headlines, learnerNames, reviewPool } from './data/people.js';
import { AVATAR_COLORS } from '../models/userModel.js';

/** Small deterministic PRNG so the seeded demo looks the same on every machine. */
function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LESSON_BLURBS = [
  (t, s) => `A focused walkthrough of ${t.toLowerCase()}, with a code-along example and a short recap of the key ideas from "${s}".`,
  (t) => `In this lesson we cover ${t.toLowerCase()} step by step, then put it into practice with a small exercise you can complete in a few minutes.`,
  (t) => `${t}: the core concepts, the most common mistakes, and the patterns professionals use in real projects.`,
  (t, s) => `Part of "${s}". You'll see ${t.toLowerCase()} applied to the course project, followed by tips you can reuse in your own work.`,
];

/** ISO timestamp `daysAgo` days in the past at a given hour (UTC). */
function daysAgoIso(daysAgo, hour = 12, minute = 0) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - daysAgo);
  d.setUTCHours(hour, minute, 0, 0);
  return d.toISOString();
}

export function seedDatabase() {
  const rand = mulberry32(20261211);
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  const between = (min, max) => min + Math.floor(rand() * (max - min + 1));

  transaction(() => {
    /* ---------------- Categories & instructors ---------------- */
    const categoryIds = {};
    const insertCategory = db.prepare('INSERT INTO categories (name, slug, icon, color, description) VALUES (?, ?, ?, ?, ?)');
    for (const c of categories) {
      categoryIds[c.name] = Number(insertCategory.run(c.name, slugify(c.name), c.icon, c.color, c.description).lastInsertRowid);
    }

    const instructorIds = {};
    const insertInstructor = db.prepare('INSERT INTO instructors (name, title, bio, avatar_color, years_experience) VALUES (?, ?, ?, ?, ?)');
    for (const i of instructors) {
      instructorIds[i.key] = Number(insertInstructor.run(i.name, i.title, i.bio, i.color, i.years).lastInsertRowid);
    }

    /* ---------------- Courses, sections, lessons ---------------- */
    const insertCourse = db.prepare(
      `INSERT INTO courses (slug, title, subtitle, description, category_id, instructor_id, level, price, objectives, requirements,
                            theme, rating, rating_count, students_count, is_featured, is_published, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`
    );
    const insertSection = db.prepare('INSERT INTO sections (course_id, title, position) VALUES (?, ?, ?)');
    const insertLesson = db.prepare(
      `INSERT INTO lessons (course_id, section_id, title, description, video_url, duration_minutes, position, is_preview)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );

    const courseRows = []; // { id, lessons: [{id, minutes}], price }
    courses.forEach((c, ci) => {
      const created = daysAgoIso(420 - ci * 23);
      const courseId = Number(
        insertCourse.run(
          slugify(c.title), c.title, c.subtitle, c.description, categoryIds[c.category], instructorIds[c.instructor],
          c.level, c.price, JSON.stringify(c.objectives), JSON.stringify(c.requirements),
          c.theme, c.rating, c.ratingCount, c.students, c.featured ? 1 : 0, created, daysAgoIso(between(3, 60))
        ).lastInsertRowid
      );
      const lessons = [];
      const videos = lessonVideoUrls(c.title, c.sections);
      let blurb = 0;
      c.sections.forEach(([sectionTitle, sectionLessons], si) => {
        const sectionId = Number(insertSection.run(courseId, sectionTitle, si).lastInsertRowid);
        sectionLessons.forEach(([title, minutes], li) => {
          const description = LESSON_BLURBS[blurb++ % LESSON_BLURBS.length](title, sectionTitle);
          const video = videos[lessons.length];
          const isPreview = si === 0 && li === 0 ? 1 : 0;
          const id = Number(insertLesson.run(courseId, sectionId, title, description, video, minutes, li, isPreview).lastInsertRowid);
          lessons.push({ id, minutes });
        });
      });
      courseRows.push({ id: courseId, price: c.price, lessons, title: c.title });
    });

    /* ---------------- Users ---------------- */
    const insertUser = db.prepare(
      `INSERT INTO users (name, email, password_hash, role, plan, headline, bio, avatar_color, created_at, last_login_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const { admin, student } = demoAccounts;
    insertUser.run(admin.name, admin.email, hashPassword(admin.password), 'admin', admin.plan, admin.headline, '', '#171827', daysAgoIso(400), daysAgoIso(0, 9));
    const alexId = Number(
      insertUser.run(student.name, student.email, hashPassword(student.password), 'student', student.plan, student.headline, student.bio, '#635BFF', daysAgoIso(60), daysAgoIso(0, 8)).lastInsertRowid
    );

    // Learners share one hashed password to keep seeding fast; they exist for admin & stats demos.
    const learnerHash = hashPassword('Learner@2026');
    const learners = learnerNames.map((name, idx) => {
      const email = `${slugify(name).replace(/-/g, '.')}@example.com`;
      const createdDaysAgo = between(2, 75);
      const plan = rand() < 0.22 ? 'pro' : rand() < 0.08 ? 'premium' : 'free';
      const id = Number(
        insertUser.run(name, email, learnerHash, 'student', plan, pick(headlines), '', AVATAR_COLORS[idx % AVATAR_COLORS.length],
          daysAgoIso(createdDaysAgo, between(7, 21), between(0, 59)), daysAgoIso(between(0, Math.min(createdDaysAgo, 10)))).lastInsertRowid
      );
      return { id, name, createdDaysAgo, plan };
    });

    /* ---------------- Enrollments & progress ---------------- */
    const insertEnrollment = db.prepare(
      `INSERT INTO enrollments (user_id, course_id, access_type, amount_paid, enrolled_at, last_accessed_at, last_lesson_id, completed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const insertProgress = db.prepare('INSERT INTO lesson_progress (user_id, lesson_id, course_id, completed_at) VALUES (?, ?, ?, ?)');

    /**
     * Enrol `userId` and complete the first `doneCount` lessons, spreading completions
     * across `completionDays` (an array of "days ago" values, oldest first).
     */
    function enrol(userId, course, { plan, enrolledDaysAgo, doneCount, completionDays }) {
      const access = course.price === 0 ? 'free' : plan === 'free' ? 'purchase' : 'subscription';
      const paid = access === 'purchase' ? course.price : 0;
      const done = course.lessons.slice(0, doneCount);
      const stamps = done.map((_, i) => {
        const day = completionDays[Math.min(i, completionDays.length - 1)];
        return daysAgoIso(day, between(7, 21), between(0, 59));
      });
      const lastLesson = done.length ? done[done.length - 1].id : null;
      const lastAccess = stamps.length ? stamps[stamps.length - 1] : daysAgoIso(enrolledDaysAgo, 10);
      const completedAt = done.length === course.lessons.length ? lastAccess : null;
      insertEnrollment.run(userId, course.id, access, paid, daysAgoIso(enrolledDaysAgo, between(8, 20)), lastAccess, lastLesson, completedAt);
      done.forEach((l, i) => insertProgress.run(userId, l.id, course.id, stamps[i]));
    }

    const byTitle = (prefix) => courseRows.find((c) => c.title.startsWith(prefix));

    // Alex: a believable learning history with a current streak.
    const jsCourse = byTitle('JavaScript Fundamentals');
    enrol(alexId, jsCourse, {
      plan: 'pro', enrolledDaysAgo: 40, doneCount: jsCourse.lessons.length,
      completionDays: [38, 37, 35, 34, 32, 30, 29, 27, 26, 24, 23, 21],
    });
    const reactCourse = byTitle('Modern React');
    enrol(alexId, reactCourse, { plan: 'pro', enrolledDaysAgo: 21, doneCount: 8, completionDays: [19, 16, 13, 10, 7, 5, 3, 0] });
    const pandas = byTitle('Python for Data Analysis');
    enrol(alexId, pandas, { plan: 'pro', enrolledDaysAgo: 12, doneCount: 4, completionDays: [11, 6, 2, 1] });
    const figma = byTitle('UI Design Systems');
    enrol(alexId, figma, { plan: 'pro', enrolledDaysAgo: 6, doneCount: 2, completionDays: [4, 4] });
    const llm = byTitle('Building LLM-Powered');
    enrol(alexId, llm, { plan: 'pro', enrolledDaysAgo: 1, doneCount: 0, completionDays: [] });

    // Other learners: random enrolments over the last ~10 weeks.
    for (const learner of learners) {
      const count = between(1, 4);
      const chosen = new Set();
      while (chosen.size < count) chosen.add(pick(courseRows));
      for (const course of chosen) {
        const enrolledDaysAgo = between(0, learner.createdDaysAgo);
        const ratio = rand();
        const doneCount = Math.floor(course.lessons.length * (ratio > 0.85 ? 1 : ratio));
        const completionDays = Array.from({ length: doneCount }, (_, i) =>
          Math.max(0, enrolledDaysAgo - Math.round(((i + 1) / Math.max(doneCount, 1)) * enrolledDaysAgo * 0.9))
        );
        enrol(learner.id, course, { plan: learner.plan, enrolledDaysAgo, doneCount, completionDays });
      }
    }

    /* ---------------- Reviews ---------------- */
    const insertReview = db.prepare(
      'INSERT INTO reviews (course_id, user_id, author_name, rating, comment, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    );
    courseRows.forEach((course, ci) => {
      const reviewers = [...learners].sort(() => rand() - 0.5).slice(0, between(4, 6));
      reviewers.forEach((r, ri) => {
        const [rating, comment] = reviewPool[(ci * 3 + ri) % reviewPool.length];
        insertReview.run(course.id, r.id, r.name, rating, comment, daysAgoIso(between(1, 120), between(8, 22)));
      });
    });
  });

  const counts = db
    .prepare(
      `SELECT (SELECT COUNT(*) FROM courses) AS courses, (SELECT COUNT(*) FROM lessons) AS lessons,
              (SELECT COUNT(*) FROM users) AS users, (SELECT COUNT(*) FROM enrollments) AS enrollments`
    )
    .get();
  console.log(
    `[eduflow] Seeded ${counts.courses} courses, ${counts.lessons} lessons, ${counts.users} users, ${counts.enrollments} enrollments.`
  );
  console.log(`[eduflow] Demo logins → admin: ${demoAccounts.admin.email} / ${demoAccounts.admin.password}`);
  console.log(`[eduflow]               student: ${demoAccounts.student.email} / ${demoAccounts.student.password}`);
}

/**
 * Brings databases seeded by earlier versions up to date without touching user data:
 *  - placeholder sample clips → topic-matched course videos
 *  - first lesson still showing the full-length course video → the course's short intro video
 *  - one long video split across every section → a different video for each section
 * Only lessons that still hold exactly what an earlier seed wrote are changed, so admin edits are kept.
 */
export function upgradeSampleVideos() {
  let changed = 0;
  const update = db.prepare('UPDATE lessons SET video_url = ? WHERE id = ?');
  transaction(() => {
    for (const c of courses) {
      const row = db.prepare('SELECT id FROM courses WHERE slug = ?').get(slugify(c.title));
      if (!row) continue;
      const lessons = db
        .prepare(
          `SELECT l.id, l.video_url FROM lessons l JOIN sections s ON s.id = l.section_id
           WHERE l.course_id = ? ORDER BY s.position, s.id, l.position, l.id`
        )
        .all(row.id);
      const current = lessonVideoUrls(c.title, c.sections);
      const previousVersions = legacyLessonVideoUrls(c.title, c.sections);
      lessons.forEach((lesson, i) => {
        if (!current[i] || lesson.video_url === current[i]) return;
        const isPlaceholder = lesson.video_url.includes('gtv-videos-bucket');
        const isPreviousSeed = previousVersions.some((urls) => urls[i] === lesson.video_url);
        if (isPlaceholder || isPreviousSeed) changed += update.run(current[i], lesson.id).changes;
      });
    }
  });
  if (changed) console.log(`[eduflow] Updated ${changed} lesson videos (short course intros + topic-matched lessons).`);
}
