// End-to-end API smoke test. Start the server first, then run:
//   node scripts/smoke-test.js            (defaults to http://localhost:5050/api)
//   API_URL=http://localhost:5055/api node scripts/smoke-test.js
const API = process.env.API_URL || 'http://localhost:5050/api';
let passed = 0;
let failed = 0;

async function call(method, path, { token, body } = {}) {
  const res = await fetch(API + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

function check(name, condition, info = '') {
  if (condition) { passed += 1; console.log(`  \x1b[32m✓\x1b[0m ${name}`); }
  else { failed += 1; console.log(`  \x1b[31m✗ ${name}\x1b[0m ${info}`); }
}

const email = `smoke.${Date.now()}@example.com`;

console.log(`\nEduFlow API smoke test → ${API}\n`);

let r = await call('GET', '/health');
check('health check', r.status === 200 && r.data.status === 'ok');

r = await call('GET', '/courses?limit=50');
check('list courses', r.status === 200 && r.data.courses.length >= 10, JSON.stringify(r.data).slice(0, 200));
const courses = r.data.courses;

r = await call('GET', '/courses?search=react');
check('search courses', r.data.courses.some((c) => /react/i.test(c.title)));

r = await call('GET', '/courses?category=data-science&level=Beginner');
check('filter by category & level', r.data.courses.length > 0 && r.data.courses.every((c) => c.category.slug === 'data-science' && c.level === 'Beginner'));

r = await call('GET', '/courses?price=free&sort=rating');
check('filter free courses', r.data.courses.every((c) => c.price === 0));

r = await call('GET', '/categories');
check('list categories', r.data.categories.length === 8);

r = await call('POST', '/auth/register', { body: { name: 'Smoke Test', email, password: 'weak' } });
check('register rejects weak password', r.status === 400 && /Password needs/.test(r.data.message));

r = await call('POST', '/auth/register', { body: { name: 'Smoke Test', email, password: 'Str0ngPass' } });
check('register', r.status === 201 && r.data.token, JSON.stringify(r.data));
const token = r.data.token;

r = await call('POST', '/auth/register', { body: { name: 'Smoke Test', email, password: 'Str0ngPass' } });
check('duplicate email rejected', r.status === 409);

r = await call('POST', '/auth/login', { body: { email, password: 'WrongPass1' } });
check('login rejects wrong password', r.status === 401);

r = await call('POST', '/auth/login', { body: { email, password: 'Str0ngPass' } });
check('login', r.status === 200 && r.data.user.email === email);

r = await call('GET', '/auth/me', { token });
check('me', r.data.user?.email === email);

r = await call('GET', '/auth/me', { token: token + 'x' });
check('tampered token rejected', r.status === 401);

const free = courses.find((c) => c.price === 0);
const paid = courses.find((c) => c.price > 0);

r = await call('GET', `/courses/${paid.slug}`, { token });
const lockedLesson = r.data.curriculum[1].lessons[0];
check('course details', r.status === 200 && r.data.instructor && r.data.reviews.length > 0);
check('non-preview video hidden before enrolling', lockedLesson && !('videoUrl' in lockedLesson));
check('preview video visible', Boolean(r.data.curriculum[0].lessons[0].videoUrl));

r = await call('POST', `/courses/${paid.id}/enroll`, { token });
check('paid course requires purchase on free plan', r.status === 402);

r = await call('POST', `/courses/${paid.id}/enroll`, { token, body: { purchase: true } });
check('purchase & enroll', r.status === 201);

r = await call('POST', `/courses/${free.id}/enroll`, { token });
check('enroll free course', r.status === 201);

r = await call('GET', `/learn/courses/${free.slug}`, { token });
check('learning data', r.status === 200 && r.data.curriculum.length > 0 && r.data.progress.percent === 0);
const firstLesson = r.data.curriculum[0].lessons[0];

r = await call('POST', `/learn/lessons/${firstLesson.id}/progress`, { token, body: { completed: true } });
check('mark lesson complete', r.status === 200 && r.data.progress.done === 1 && r.data.nextLessonId);

r = await call('POST', `/learn/lessons/${firstLesson.id}/progress`, { token, body: { completed: false } });
check('unmark lesson', r.data.progress.done === 0);
await call('POST', `/learn/lessons/${firstLesson.id}/progress`, { token, body: { completed: true } });

r = await call('POST', `/courses/${free.id}/reviews`, { token, body: { rating: 5, comment: 'Short' } });
check('review validation', r.status === 400);
r = await call('POST', `/courses/${free.id}/reviews`, { token, body: { rating: 5, comment: 'Clear, practical and well paced course.' } });
check('add review', r.status === 201);

r = await call('GET', '/users/me/dashboard', { token });
check('dashboard', r.status === 200 && r.data.stats.enrolledCourses === 2 && r.data.stats.lessonsCompleted === 1 && r.data.activity.length === 30);

r = await call('PUT', '/users/me/plan', { token, body: { plan: 'pro' } });
check('upgrade plan', r.data.user?.plan === 'pro');

r = await call('PUT', '/users/me/password', { token, body: { currentPassword: 'Str0ngPass', newPassword: 'N3wPassword' } });
check('change password', r.status === 200);

r = await call('GET', '/admin/stats', { token });
check('admin route blocked for students', r.status === 403);

r = await call('POST', '/auth/login', { body: { email: 'admin@eduflow.dev', password: 'Admin@2026' } });
const admin = r.data.token;
check('admin login', r.data.user?.role === 'admin');

r = await call('GET', '/admin/stats', { token: admin });
check('admin stats', r.status === 200 && r.data.totals.students > 0 && r.data.daily.length === 30);

r = await call('POST', '/admin/courses', { token: admin, body: { title: 'Smoke Test Course', price: 10, level: 'Beginner', categoryId: 1, instructorId: 1, objectives: ['One'] } });
check('create course', r.status === 201, JSON.stringify(r.data));
const cid = r.data.course.id;

r = await call('POST', `/admin/courses/${cid}/sections`, { token: admin, body: { title: 'Intro' } });
check('add section', r.data.curriculum?.length === 1);
const sid = r.data.curriculum[0].id;

r = await call('POST', `/admin/sections/${sid}/lessons`, { token: admin, body: { title: 'Hello', durationMinutes: 7 } });
check('add lesson', r.data.curriculum[0].lessons.length === 1);
const lid = r.data.curriculum[0].lessons[0].id;

r = await call('PUT', `/admin/lessons/${lid}`, { token: admin, body: { title: 'Hello world', isPreview: true } });
check('edit lesson', r.data.curriculum[0].lessons[0].title === 'Hello world' && r.data.curriculum[0].lessons[0].isPreview);

r = await call('PUT', `/admin/courses/${cid}`, { token: admin, body: { isPublished: false } });
check('unpublish course', r.data.course.isPublished === false);

r = await call('DELETE', `/admin/courses/${cid}`, { token: admin });
check('delete course', r.status === 200);

r = await call('POST', '/categories', { token: admin, body: { name: 'Smoke Cat', icon: 'Camera', color: '#123456' } });
check('create category', r.status === 201);
r = await call('DELETE', `/categories/${r.data.category.id}`, { token: admin });
check('delete category', r.status === 200);

r = await call('GET', `/admin/users?search=smoke`, { token: admin });
check('search users', r.data.users.length === 1);
const uid = r.data.users[0].id;
r = await call('DELETE', `/admin/users/${uid}`, { token: admin });
check('delete user', r.status === 200);

r = await call('GET', '/nope');
check('unknown route 404', r.status === 404);

console.log(`\n${passed} passed, ${failed} failed\n`);
process.exit(failed ? 1 : 0);
