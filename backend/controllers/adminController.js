import { AnalyticsModel } from '../models/analyticsModel.js';
import { CourseModel } from '../models/courseModel.js';
import { CategoryModel } from '../models/categoryModel.js';
import { InstructorModel } from '../models/instructorModel.js';
import { UserModel } from '../models/userModel.js';
import { AppError } from '../utils/AppError.js';
import { clamp, slugify, toInt } from '../utils/helpers.js';

/* ------------------------------- Statistics ------------------------------- */

export function platformStats(_req, res) {
  res.json({
    totals: AnalyticsModel.platformTotals(),
    daily: AnalyticsModel.dailySeries(30),
    topCourses: AnalyticsModel.topCourses(5),
    byCategory: AnalyticsModel.enrollmentsByCategory(),
    plans: AnalyticsModel.planDistribution(),
    recentEnrollments: AnalyticsModel.recentEnrollments(8),
  });
}

/* --------------------------------- Courses -------------------------------- */

function assertRefs({ categoryId, instructorId }) {
  if (categoryId != null && !CategoryModel.findById(categoryId)) throw AppError.badRequest('Selected category does not exist');
  if (instructorId != null && !InstructorModel.findById(instructorId)) throw AppError.badRequest('Selected instructor does not exist');
}

function uniqueSlug(title, exceptId = 0) {
  const base = slugify(title) || 'course';
  let slug = base;
  let n = 2;
  while (CourseModel.slugExists(slug, exceptId)) slug = `${base}-${n++}`;
  return slug;
}

export function listCourses(req, res) {
  const { courses, total } = CourseModel.list({
    search: req.query.search || '',
    category: req.query.category || '',
    sort: req.query.sort || 'newest',
    includeUnpublished: true,
    page: 1,
    limit: 200,
  });
  res.json({ courses, total });
}

export function getCourse(req, res) {
  const course = CourseModel.findById(req.params.id);
  if (!course) throw AppError.notFound('Course not found');
  res.json({ course, curriculum: CourseModel.curriculum(course.id) });
}

export function createCourse(req, res) {
  assertRefs(req.body);
  const course = CourseModel.create({ ...req.body, slug: uniqueSlug(req.body.title) });
  res.status(201).json({ course, curriculum: [] });
}

export function updateCourse(req, res) {
  const id = Number(req.params.id);
  const existing = CourseModel.findById(id);
  if (!existing) throw AppError.notFound('Course not found');
  assertRefs(req.body);
  const data = { ...req.body };
  if (data.title && data.title !== existing.title) data.slug = uniqueSlug(data.title, id);
  res.json({ course: CourseModel.update(id, data) });
}

export function deleteCourse(req, res) {
  if (!CourseModel.remove(Number(req.params.id))) throw AppError.notFound('Course not found');
  res.json({ message: 'Course deleted' });
}

/* ---------------------------- Sections & lessons --------------------------- */

export function createSection(req, res) {
  const course = CourseModel.findById(req.params.id);
  if (!course) throw AppError.notFound('Course not found');
  CourseModel.createSection(course.id, req.body.title);
  res.status(201).json({ curriculum: CourseModel.curriculum(course.id) });
}

export function updateSection(req, res) {
  const section = CourseModel.findSection(req.params.id);
  if (!section) throw AppError.notFound('Section not found');
  CourseModel.updateSection(section.id, req.body);
  res.json({ curriculum: CourseModel.curriculum(section.course_id) });
}

export function deleteSection(req, res) {
  const section = CourseModel.findSection(req.params.id);
  if (!section) throw AppError.notFound('Section not found');
  CourseModel.removeSection(section.id);
  res.json({ curriculum: CourseModel.curriculum(section.course_id) });
}

export function createLesson(req, res) {
  const section = CourseModel.findSection(req.params.id);
  if (!section) throw AppError.notFound('Section not found');
  CourseModel.createLesson(section, req.body);
  res.status(201).json({ curriculum: CourseModel.curriculum(section.course_id) });
}

export function updateLesson(req, res) {
  const lesson = CourseModel.findLesson(req.params.id);
  if (!lesson) throw AppError.notFound('Lesson not found');
  if (req.body.sectionId) {
    const target = CourseModel.findSection(req.body.sectionId);
    if (!target || target.course_id !== lesson.course_id) throw AppError.badRequest('Section belongs to a different course');
  }
  CourseModel.updateLesson(lesson.id, req.body);
  res.json({ curriculum: CourseModel.curriculum(lesson.course_id) });
}

export function deleteLesson(req, res) {
  const lesson = CourseModel.findLesson(req.params.id);
  if (!lesson) throw AppError.notFound('Lesson not found');
  CourseModel.removeLesson(lesson.id);
  res.json({ curriculum: CourseModel.curriculum(lesson.course_id) });
}

/* ------------------------------ Users/students ----------------------------- */

export function listUsers(req, res) {
  const page = Math.max(1, toInt(req.query.page, 1));
  const limit = clamp(toInt(req.query.limit, 12), 1, 100);
  const { rows, total } = UserModel.list({ search: String(req.query.search || '').trim(), role: req.query.role || '', page, limit });
  res.json({ users: rows, pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) } });
}

export function updateUser(req, res) {
  const id = Number(req.params.id);
  const user = UserModel.findById(id);
  if (!user) throw AppError.notFound('User not found');
  if (id === req.user.id && req.body.role && req.body.role !== 'admin') {
    throw AppError.badRequest("You can't remove your own admin role");
  }
  res.json({ user: UserModel.adminUpdate(id, req.body) });
}

export function deleteUser(req, res) {
  const id = Number(req.params.id);
  if (id === req.user.id) throw AppError.badRequest("You can't delete your own account from the admin panel");
  const user = UserModel.findById(id);
  if (!user) throw AppError.notFound('User not found');
  if (user.role === 'admin' && UserModel.countAdmins() <= 1) throw AppError.badRequest('At least one admin must remain');
  UserModel.remove(id);
  res.json({ message: `${user.name} was removed` });
}

export function listInstructors(_req, res) {
  res.json({ instructors: InstructorModel.list() });
}
