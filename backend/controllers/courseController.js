import { CourseModel } from '../models/courseModel.js';
import { InstructorModel } from '../models/instructorModel.js';
import { EnrollmentModel } from '../models/enrollmentModel.js';
import { ReviewModel } from '../models/reviewModel.js';
import { AppError } from '../utils/AppError.js';
import { clamp, toInt } from '../utils/helpers.js';
import { UNLIMITED_PLANS } from '../config/plans.js';

export function listCourses(req, res) {
  const page = Math.max(1, toInt(req.query.page, 1));
  const limit = clamp(toInt(req.query.limit, 9), 1, 50);
  const { search = '', category = '', level = '', price = '', sort = 'popular', featured } = req.query;

  const { courses, total } = CourseModel.list({
    search: String(search).trim().slice(0, 100),
    category,
    level,
    price,
    sort,
    featured: featured === '1' || featured === 'true',
    page,
    limit,
  });

  res.json({ courses, pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) } });
}

/** How (if at all) the current user can access a paid course. */
export function accessFor(user, course) {
  if (!user) return 'guest';
  if (course.price === 0) return 'free';
  if (user.role === 'admin') return 'admin';
  if (UNLIMITED_PLANS.includes(user.plan)) return 'subscription';
  return 'purchase';
}

export function getCourse(req, res) {
  const course = CourseModel.findBySlug(req.params.slug);
  const isAdmin = req.user?.role === 'admin';
  if (!course || (!course.isPublished && !isAdmin)) throw AppError.notFound('Course not found');

  const enrollment = req.user ? EnrollmentModel.find(req.user.id, course.id) : null;
  const curriculum = CourseModel.curriculum(course.id, (lesson) => Boolean(enrollment) || lesson.isPreview);

  let progress = null;
  if (enrollment) {
    const completedIds = EnrollmentModel.completedLessonIds(req.user.id, course.id);
    progress = {
      completed: completedIds.length,
      total: course.lessonCount,
      percent: course.lessonCount ? Math.round((completedIds.length / course.lessonCount) * 100) : 0,
    };
  }

  const related = CourseModel.list({ category: course.category?.slug, limit: 4 })
    .courses.filter((c) => c.id !== course.id)
    .slice(0, 3);

  res.json({
    course,
    curriculum,
    instructor: course.instructor ? InstructorModel.profile(course.instructor.id) : null,
    reviews: ReviewModel.listForCourse(course.id, 12),
    ratingBreakdown: ReviewModel.breakdown(course.id),
    userReview: req.user ? ReviewModel.findByUser(course.id, req.user.id) : null,
    enrollment: enrollment
      ? { isEnrolled: true, accessType: enrollment.access_type, enrolledAt: enrollment.enrolled_at, completedAt: enrollment.completed_at, progress }
      : { isEnrolled: false, access: accessFor(req.user, course) },
    related,
  });
}

export function addReview(req, res) {
  const course = CourseModel.findById(req.params.id);
  if (!course) throw AppError.notFound('Course not found');
  if (!EnrollmentModel.find(req.user.id, course.id)) {
    throw AppError.forbidden('Enroll in this course to leave a review');
  }
  const { rating, comment } = req.body;
  const previous = ReviewModel.upsert({ courseId: course.id, user: req.user, rating, comment });
  CourseModel.applyRating(course.id, rating, previous);
  res.status(previous === null ? 201 : 200).json({
    message: previous === null ? 'Thanks for your review!' : 'Your review was updated',
    reviews: ReviewModel.listForCourse(course.id, 12),
    ratingBreakdown: ReviewModel.breakdown(course.id),
    course: CourseModel.findById(course.id),
  });
}

export function getInstructor(req, res) {
  const instructor = InstructorModel.profile(req.params.id);
  if (!instructor) throw AppError.notFound('Instructor not found');
  const courses = CourseModel.list({ limit: 50 }).courses.filter((c) => c.instructor?.id === instructor.id);
  res.json({ instructor, courses });
}
