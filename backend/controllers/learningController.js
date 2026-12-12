import { CourseModel } from '../models/courseModel.js';
import { EnrollmentModel } from '../models/enrollmentModel.js';
import { AppError } from '../utils/AppError.js';

function requireEnrollment(userId, courseId) {
  const enrollment = EnrollmentModel.find(userId, courseId);
  if (!enrollment) throw AppError.forbidden('Enroll in this course to start learning');
  return enrollment;
}

/** Everything the video learning page needs in one request. */
export function getLearningData(req, res) {
  const course = CourseModel.findBySlug(req.params.slug);
  if (!course) throw AppError.notFound('Course not found');
  const enrollment = requireEnrollment(req.user.id, course.id);

  const curriculum = CourseModel.curriculum(course.id);
  const ordered = CourseModel.orderedLessons(course.id);
  const completedLessonIds = EnrollmentModel.completedLessonIds(req.user.id, course.id);
  const done = new Set(completedLessonIds);

  // Resume where the learner left off, otherwise the first unfinished lesson.
  const resumeLessonId =
    (enrollment.last_lesson_id && ordered.some((l) => l.id === enrollment.last_lesson_id) && enrollment.last_lesson_id) ||
    ordered.find((l) => !done.has(l.id))?.id ||
    ordered[0]?.id ||
    null;

  res.json({
    course,
    curriculum,
    completedLessonIds,
    resumeLessonId,
    progress: {
      completed: completedLessonIds.length,
      total: ordered.length,
      percent: ordered.length ? Math.round((completedLessonIds.length / ordered.length) * 100) : 0,
    },
    enrollment: { enrolledAt: enrollment.enrolled_at, completedAt: enrollment.completed_at, accessType: enrollment.access_type },
  });
}

export function setLessonProgress(req, res) {
  const lesson = CourseModel.findLesson(req.params.lessonId);
  if (!lesson) throw AppError.notFound('Lesson not found');
  requireEnrollment(req.user.id, lesson.course_id);

  const completed = req.body.completed !== false;
  const progress = EnrollmentModel.setLessonComplete(req.user.id, lesson, completed);
  EnrollmentModel.touch(req.user.id, lesson.course_id, lesson.id);

  const ordered = CourseModel.orderedLessons(lesson.course_id);
  const idx = ordered.findIndex((l) => l.id === lesson.id);

  res.json({
    lessonId: lesson.id,
    completed,
    progress,
    completedLessonIds: EnrollmentModel.completedLessonIds(req.user.id, lesson.course_id),
    nextLessonId: ordered[idx + 1]?.id ?? null,
  });
}

export function trackLessonAccess(req, res) {
  const lesson = CourseModel.findLesson(req.params.lessonId);
  if (!lesson) throw AppError.notFound('Lesson not found');
  requireEnrollment(req.user.id, lesson.course_id);
  EnrollmentModel.touch(req.user.id, lesson.course_id, lesson.id);
  res.json({ ok: true });
}
