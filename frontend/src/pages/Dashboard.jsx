import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CalendarDays, CircleCheck, CirclePlay, Clock, Compass, Flame, GraduationCap, TrendingDown, TrendingUp } from 'lucide-react';
import { api } from '../api/client.js';
import { useApi } from '../hooks/useApi.js';
import { useAuth } from '../hooks/useAuth.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import CourseCover from '../components/course/CourseCover.jsx';
import { BarChart, DonutChart } from '../components/charts/Charts.jsx';
import { ProgressBar, ProgressRing } from '../components/ui/Progress.jsx';
import { EmptyState, ErrorState } from '../components/ui/Feedback.jsx';
import { Skeleton } from '../components/ui/Spinner.jsx';
import Button from '../components/ui/Button.jsx';
import { formatDate, formatDuration, greeting, timeAgo } from '../utils/format.js';

function StatCard({ icon: Icon, label, value, detail, tone = 'primary' }) {
  return (
    <div className={`stat-card stat-card--${tone}`}>
      <span className="stat-card__icon"><Icon size={20} aria-hidden="true" /></span>
      <div>
        <span className="stat-card__label">{label}</span>
        <strong className="stat-card__value">{value}</strong>
        {detail && <span className="stat-card__detail">{detail}</span>}
      </div>
    </div>
  );
}

const learnUrl = (slug, lessonId) => `/learn/${slug}${lessonId ? `?lesson=${lessonId}` : ''}`;

function ContinueCard({ item }) {
  const lesson = item.nextLesson || item.lastLesson;
  const done = item.progress.percent === 100;
  return (
    <article className="continue-card">
      <Link to={learnUrl(item.course.slug, lesson?.id)} className="continue-card__cover" tabIndex={-1} aria-hidden="true">
        <CourseCover course={item.course} size="sm" />
        <span className="continue-card__play"><CirclePlay size={22} /></span>
      </Link>
      <div className="continue-card__body">
        <span className="continue-card__category" style={{ color: item.course.category?.color }}>{item.course.category?.name}</span>
        <h3><Link to={learnUrl(item.course.slug, lesson?.id)}>{item.course.title}</Link></h3>
        <p className="continue-card__next">
          {done ? 'Completed, ready to review' : item.nextLesson ? <>Next: {item.nextLesson.title}</> : 'Start the first lesson'}
        </p>
        <ProgressBar value={item.progress.percent} size="sm" tone={done ? 'accent' : 'primary'} />
        <div className="continue-card__meta">
          <span>{item.progress.completed}/{item.progress.total} lessons</span>
          <span>{item.lastAccessedAt ? `Opened ${timeAgo(item.lastAccessedAt)}` : `Enrolled ${timeAgo(item.enrolledAt)}`}</span>
        </div>
      </div>
    </article>
  );
}

function DashboardSkeleton() {
  return (
    <div className="container dashboard">
      <Skeleton height={40} width="40%" />
      <div className="stat-grid">{[0, 1, 2, 3].map((i) => <Skeleton key={i} height={96} radius={16} />)}</div>
      <div className="dashboard__grid">
        <Skeleton height={360} radius={20} />
        <Skeleton height={360} radius={20} />
      </div>
    </div>
  );
}

export default function Dashboard() {
  useDocumentTitle('My learning');
  const { user } = useAuth();
  const { data, loading, error, reload } = useApi(() => api.me.dashboard(), []);
  const [range, setRange] = useState(7);
  const [filter, setFilter] = useState('all');

  const activity = useMemo(() => {
    if (!data) return [];
    return data.activity.slice(-range).map((d) => {
      const date = new Date(`${d.date}T12:00:00Z`);
      return {
        label: range === 7 ? date.toLocaleDateString('en-US', { weekday: 'short' }) : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        tooltip: `${formatDate(date.toISOString(), { weekday: 'long', month: 'short', day: 'numeric' })} · ${d.lessons} ${d.lessons === 1 ? 'lesson' : 'lessons'}`,
        value: d.minutes,
      };
    });
  }, [data, range]);

  if (loading && !data) return <DashboardSkeleton />;
  if (error) return <div className="container section"><ErrorState error={error} onRetry={reload} /></div>;

  const { stats, recentCourses, upcoming, enrollments, categoryBreakdown } = data;
  const firstName = user.name.split(' ')[0];
  const rangeMinutes = activity.reduce((s, d) => s + d.value, 0);

  const filtered = enrollments.filter((e) =>
    filter === 'all' ? true : filter === 'completed' ? e.progress.percent === 100 : e.progress.percent < 100
  );

  const trend = stats.weekOverWeek;
  const summary =
    stats.enrolledCourses === 0
      ? 'Enroll in your first course to start tracking progress.'
      : stats.minutesThisWeek > 0
        ? `You've learned for ${formatDuration(stats.minutesThisWeek)} in the last 7 days. ${stats.currentStreak > 1 ? `You've learned ${stats.currentStreak} days in a row.` : 'Keep the momentum going.'}`
        : 'No lessons completed this week yet. A 10-minute lesson is a great restart.';

  return (
    <div className="container dashboard">
      <header className="dashboard__header">
        <div>
          <h1>{greeting()}, {firstName}</h1>
          <p>{summary}</p>
        </div>
        <Button variant="secondary" icon={Compass} to="/courses">Explore courses</Button>
      </header>

      <div className="stat-grid">
        <StatCard icon={BookOpen} label="Enrolled courses" value={stats.enrolledCourses} detail={`${stats.inProgressCourses} in progress, ${stats.completedCourses} completed`} />
        <StatCard icon={CircleCheck} label="Lessons completed" value={stats.lessonsCompleted} detail={`${stats.averageProgress}% average course progress`} tone="accent" />
        <StatCard
          icon={Clock}
          label="Time learned"
          value={formatDuration(stats.minutesLearned)}
          detail={
            trend === null ? `${formatDuration(stats.minutesThisWeek)} this week` : (
              <span className={trend >= 0 ? 'trend-up' : 'trend-down'}>
                {trend >= 0 ? <TrendingUp size={14} aria-hidden="true" /> : <TrendingDown size={14} aria-hidden="true" />} {Math.abs(trend)}% vs last week
              </span>
            )
          }
          tone="sky"
        />
        <StatCard icon={Flame} label="Current streak" value={`${stats.currentStreak} ${stats.currentStreak === 1 ? 'day' : 'days'}`} detail={stats.currentStreak ? 'Complete a lesson today to extend it' : 'Complete a lesson to start one'} tone="orange" />
      </div>

      {stats.enrolledCourses === 0 ? (
        <EmptyState icon={GraduationCap} title="Your learning space is ready" action={<Button to="/courses">Find a course</Button>}>
          Courses you enroll in appear here with your progress, upcoming lessons and learning statistics.
        </EmptyState>
      ) : (
        <div className="dashboard__grid">
          <div className="dashboard__main">
            <section className="panel">
              <div className="panel__head">
                <h2>Continue learning</h2>
              </div>
              <div className="continue-grid">
                {recentCourses.map((item) => <ContinueCard key={item.enrollmentId} item={item} />)}
              </div>
            </section>

            <section className="panel">
              <div className="panel__head">
                <div>
                  <h2>Learning activity</h2>
                  <p>{formatDuration(rangeMinutes)} of lessons completed in the last {range} days</p>
                </div>
                <div className="segmented" role="radiogroup" aria-label="Date range">
                  {[7, 30].map((r) => (
                    <button key={r} role="radio" aria-checked={range === r} className={range === r ? 'is-active' : ''} onClick={() => setRange(r)}>
                      {r} days
                    </button>
                  ))}
                </div>
              </div>
              <BarChart data={activity} formatValue={(v) => `${v}m`} emptyLabel="No lessons completed in this period" />
            </section>

            <section className="panel">
              <div className="panel__head">
                <h2>My courses</h2>
                <div className="segmented" role="radiogroup" aria-label="Filter courses">
                  {[['all', 'All'], ['active', 'In progress'], ['completed', 'Completed']].map(([v, l]) => (
                    <button key={v} role="radio" aria-checked={filter === v} className={filter === v ? 'is-active' : ''} onClick={() => setFilter(v)}>{l}</button>
                  ))}
                </div>
              </div>
              {filtered.length === 0 ? (
                <p className="text-muted panel__empty">{filter === 'completed' ? 'No completed courses yet. You’re closer than you think.' : 'Everything here is complete.'}</p>
              ) : (
                <ul className="course-rows">
                  {filtered.map((e) => (
                    <li key={e.enrollmentId} className="course-row">
                      <CourseCover course={e.course} size="xs" showIcon={false} />
                      <div className="course-row__info">
                        <Link to={`/courses/${e.course.slug}`}>{e.course.title}</Link>
                        <span>{e.course.instructor?.name} · {formatDuration(e.course.durationMinutes)}</span>
                      </div>
                      <div className="course-row__progress">
                        <ProgressBar value={e.progress.percent} size="sm" tone={e.progress.percent === 100 ? 'accent' : 'primary'} />
                        <span>{e.progress.percent}%</span>
                      </div>
                      <Button size="sm" variant={e.progress.percent === 100 ? 'secondary' : 'primary'} to={learnUrl(e.course.slug, e.nextLesson?.id)}>
                        {e.progress.percent === 0 ? 'Start' : e.progress.percent === 100 ? 'Review' : 'Resume'}
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <div className="dashboard__side">
            <section className="panel panel--progress">
              <h2>Overall progress</h2>
              <ProgressRing value={stats.averageProgress} size={150} stroke={12}>
                <strong>{stats.averageProgress}%</strong>
                <span>average</span>
              </ProgressRing>
              <ul className="progress-legend">
                <li><span className="dot dot--accent" /> {stats.completedCourses} completed</li>
                <li><span className="dot dot--primary" /> {stats.inProgressCourses} in progress</li>
                <li><span className="dot dot--line" /> {stats.enrolledCourses - stats.completedCourses - stats.inProgressCourses} not started</li>
              </ul>
            </section>

            <section className="panel">
              <div className="panel__head">
                <h2>Upcoming lessons</h2>
                <CalendarDays size={18} className="text-faint" aria-hidden="true" />
              </div>
              {upcoming.length === 0 ? (
                <p className="text-muted">You're all caught up. Enroll in a new course to see what's next.</p>
              ) : (
                <ol className="upcoming">
                  {upcoming.map((u) => (
                    <li key={u.courseId}>
                      <Link to={learnUrl(u.courseSlug, u.lesson.id)}>
                        <span className="upcoming__bar" style={{ background: u.category?.color }} />
                        <span className="upcoming__text">
                          <strong>{u.lesson.title}</strong>
                          <span>{u.courseTitle}</span>
                        </span>
                        <span className="upcoming__time">{formatDuration(u.lesson.durationMinutes)}</span>
                      </Link>
                    </li>
                  ))}
                </ol>
              )}
            </section>

            {categoryBreakdown.length > 0 && (
              <section className="panel">
                <h2>Time by category</h2>
                <DonutChart
                  data={categoryBreakdown.map((c) => ({ name: c.name, value: c.minutes, color: c.color }))}
                  centerValue={formatDuration(stats.minutesLearned)}
                  centerLabel="total"
                  formatValue={formatDuration}
                />
              </section>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
