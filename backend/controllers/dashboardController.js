import { AnalyticsModel } from '../models/analyticsModel.js';
import { EnrollmentModel } from '../models/enrollmentModel.js';

/** Consecutive days (ending today or yesterday) with at least one completed lesson. */
function currentStreak(activeDays) {
  if (!activeDays.length) return 0;
  const dayMs = 86_400_000;
  const today = Date.parse(new Date().toISOString().slice(0, 10));
  let expected = Date.parse(activeDays[0]);
  if (today - expected > dayMs) return 0;
  let streak = 0;
  for (const day of activeDays) {
    if (Date.parse(day) !== expected) break;
    streak += 1;
    expected -= dayMs;
  }
  return streak;
}

export function studentDashboard(req, res) {
  const userId = req.user.id;
  const enrollments = EnrollmentModel.listForUser(userId);
  const totals = AnalyticsModel.studentTotals(userId);
  const activity = AnalyticsModel.studentActivity(userId, 30);
  const activeDays = AnalyticsModel.studentActiveDays(userId);

  const completedCourses = enrollments.filter((e) => e.progress.total > 0 && e.progress.percent === 100).length;
  const inProgress = enrollments.filter((e) => e.progress.percent > 0 && e.progress.percent < 100).length;
  const avgProgress = enrollments.length
    ? Math.round(enrollments.reduce((s, e) => s + e.progress.percent, 0) / enrollments.length)
    : 0;

  const last7 = activity.slice(-7).reduce((s, d) => s + d.minutes, 0);
  const prev7 = activity.slice(-14, -7).reduce((s, d) => s + d.minutes, 0);

  const upcoming = enrollments
    .filter((e) => e.nextLesson)
    .map((e) => ({
      courseId: e.course.id,
      courseSlug: e.course.slug,
      courseTitle: e.course.title,
      theme: e.course.theme,
      category: e.course.category,
      lesson: e.nextLesson,
      progress: e.progress.percent,
    }))
    .slice(0, 5);

  res.json({
    stats: {
      enrolledCourses: enrollments.length,
      completedCourses,
      inProgressCourses: inProgress,
      lessonsCompleted: totals.lessons_completed,
      minutesLearned: totals.minutes_learned,
      averageProgress: avgProgress,
      currentStreak: currentStreak(activeDays),
      minutesThisWeek: last7,
      weekOverWeek: prev7 ? Math.round(((last7 - prev7) / prev7) * 100) : null,
    },
    recentCourses: enrollments.slice(0, 4),
    enrollments,
    upcoming,
    activity,
    categoryBreakdown: AnalyticsModel.studentCategoryMinutes(userId),
  });
}
